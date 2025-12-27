import { Request, Response, NextFunction } from 'express';
import { roleService } from '../services';
import { ApiResponse } from '../types';

export const roleController = {
  async findAll(
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
  ): Promise<void> {
    try {
      const includeUsers = req.query.includeUsers === 'true';
      const roles = await roleService.findAll(includeUsers);

      res.json({ data: roles });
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
      const includeUsers = req.query.includeUsers === 'true';
      const role = await roleService.findById(id, includeUsers);

      res.json({ data: role });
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
      const role = await roleService.create(req.body);

      res.status(201).json({
        data: role,
        message: 'Role created successfully',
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
      const role = await roleService.update(id, req.body);

      res.json({
        data: role,
        message: 'Role updated successfully',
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
      await roleService.delete(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
