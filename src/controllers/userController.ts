import { Request, Response, NextFunction } from 'express';
import { userService } from '../services';
import { ApiResponse } from '../types';
import { getPaginationParams } from '../utils/pagination';

export const userController = {
  async findAll(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const { page, pageSize } = req.query;
      const pagination = getPaginationParams(
        Number(page) || undefined,
        Number(pageSize) || undefined
      );

      const result = await userService.findAll(pagination);

      res.json({
        data: result.users,
        meta: result.meta,
      });
    } catch (error) {
      next(error);
    }
  },

  async findById(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const user = await userService.findById(id);

      res.json({ data: user });
    } catch (error) {
      next(error);
    }
  },

  async create(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = await userService.create(req.body);

      res.status(201).json({
        data: user,
        message: 'User created successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async update(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      const user = await userService.update(id, req.body);

      res.json({
        data: user,
        message: 'User updated successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);
      await userService.delete(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },

  async assignRoles(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const { roleIds } = req.body;
      const user = await userService.assignRoles(userId, roleIds);

      res.json({
        data: user,
        message: 'Roles assigned successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async removeRole(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = parseInt(req.params.id, 10);
      const roleId = parseInt(req.params.roleId, 10);
      const user = await userService.removeRole(userId, roleId);

      res.json({
        data: user,
        message: 'Role removed successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};
