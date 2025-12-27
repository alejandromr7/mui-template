import prisma from '../config/database';
import {
  CreateUserDTO,
  UpdateUserDTO,
  NotFoundError,
  ConflictError,
  PaginationParams,
} from '../types';
import { getPaginationMeta } from '../utils/pagination';

const userInclude = {
  roles: {
    include: {
      role: true,
    },
  },
};

// Transform to flatten roles structure
function transformUser<T extends { roles: { role: { id: number; name: string } }[] }>(
  user: T
) {
  return {
    ...user,
    roles: user.roles.map((ur) => ur.role),
  };
}

export const userService = {
  async findAll(pagination: PaginationParams) {
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
        include: userInclude,
      }),
      prisma.user.count(),
    ]);

    return {
      users: users.map(transformUser),
      meta: getPaginationMeta(total, pagination.page, pagination.pageSize),
    };
  },

  async findById(id: number) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: userInclude,
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    return transformUser(user);
  },

  async create(data: CreateUserDTO) {
    const user = await prisma.user.create({
      data,
      include: userInclude,
    });

    return transformUser(user);
  },

  async update(id: number, data: UpdateUserDTO) {
    await this.findById(id); // Check existence

    const user = await prisma.user.update({
      where: { id },
      data,
      include: userInclude,
    });

    return transformUser(user);
  },

  async delete(id: number) {
    await this.findById(id); // Check existence

    await prisma.user.delete({
      where: { id },
    });
  },

  async assignRoles(userId: number, roleIds: number[]) {
    await this.findById(userId); // Check user existence

    // Verify all roles exist
    const existingRoles = await prisma.role.findMany({
      where: { id: { in: roleIds } },
      select: { id: true },
    });

    const existingRoleIds = new Set(existingRoles.map((r: { id: number }) => r.id));
    const invalidRoleIds = roleIds.filter((id: number) => !existingRoleIds.has(id));

    if (invalidRoleIds.length > 0) {
      throw new NotFoundError(`Roles with IDs: ${invalidRoleIds.join(', ')}`);
    }

    // Get current roles to avoid duplicates
    const currentRoles = await prisma.userRole.findMany({
      where: { userId },
      select: { roleId: true },
    });

    const currentRoleIds = new Set(currentRoles.map((r: { roleId: number }) => r.roleId));
    const newRoleIds = roleIds.filter((id: number) => !currentRoleIds.has(id));

    if (newRoleIds.length === 0) {
      throw new ConflictError('All specified roles are already assigned to user');
    }

    // Assign new roles
    await prisma.userRole.createMany({
      data: newRoleIds.map((roleId) => ({
        userId,
        roleId,
      })),
      skipDuplicates: true,
    });

    return this.findById(userId);
  },

  async removeRole(userId: number, roleId: number) {
    await this.findById(userId); // Check user existence

    const userRole = await prisma.userRole.findUnique({
      where: {
        userId_roleId: { userId, roleId },
      },
    });

    if (!userRole) {
      throw new NotFoundError('User-Role assignment');
    }

    await prisma.userRole.delete({
      where: {
        userId_roleId: { userId, roleId },
      },
    });

    return this.findById(userId);
  },
};
