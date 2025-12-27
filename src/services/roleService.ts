import prisma from '../config/database';
import { CreateRoleDTO, UpdateRoleDTO, NotFoundError, ConflictError } from '../types';

const roleInclude = {
  users: {
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  },
};

// Transform to flatten users structure
function transformRole<
  T extends { users: { user: { id: number; email: string; name: string } }[] }
>(role: T) {
  return {
    ...role,
    users: role.users.map((ur) => ur.user),
  };
}

export const roleService = {
  async findAll(includeUsers = false) {
    const roles = await prisma.role.findMany({
      orderBy: { name: 'asc' },
      include: includeUsers ? roleInclude : undefined,
    });

    if (includeUsers) {
      return roles.map(transformRole);
    }

    return roles;
  },

  async findById(id: number, includeUsers = false) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: includeUsers ? roleInclude : undefined,
    });

    if (!role) {
      throw new NotFoundError('Role');
    }

    if (includeUsers && 'users' in role) {
      return transformRole(role);
    }

    return role;
  },

  async create(data: CreateRoleDTO) {
    const existing = await prisma.role.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new ConflictError(`Role with name '${data.name}' already exists`);
    }

    const role = await prisma.role.create({
      data,
    });

    return role;
  },

  async update(id: number, data: UpdateRoleDTO) {
    await this.findById(id); // Check existence

    if (data.name) {
      const existing = await prisma.role.findFirst({
        where: {
          name: data.name,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictError(`Role with name '${data.name}' already exists`);
      }
    }

    const role = await prisma.role.update({
      where: { id },
      data,
    });

    return role;
  },

  async delete(id: number) {
    await this.findById(id); // Check existence

    await prisma.role.delete({
      where: { id },
    });
  },
};
