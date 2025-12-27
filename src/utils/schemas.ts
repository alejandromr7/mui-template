import { z } from 'zod';

// User schemas
export const createUserSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email format')
      .max(255, 'Email must be at most 255 characters'),
    name: z
      .string({ required_error: 'Name is required' })
      .min(1, 'Name cannot be empty')
      .max(100, 'Name must be at most 100 characters'),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
  body: z
    .object({
      email: z
        .string()
        .email('Invalid email format')
        .max(255, 'Email must be at most 255 characters')
        .optional(),
      name: z
        .string()
        .min(1, 'Name cannot be empty')
        .max(100, 'Name must be at most 100 characters')
        .optional(),
    })
    .refine((data) => data.email !== undefined || data.name !== undefined, {
      message: 'At least one field (email or name) must be provided',
    }),
});

export const assignRolesSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
  body: z.object({
    roleIds: z
      .array(z.number().int().positive('Role ID must be a positive integer'))
      .min(1, 'At least one role ID is required'),
  }),
});

export const removeRoleSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'User ID must be a number'),
    roleId: z.string().regex(/^\d+$/, 'Role ID must be a number'),
  }),
});

// Role schemas
export const createRoleSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Name is required' })
      .min(1, 'Name cannot be empty')
      .max(50, 'Name must be at most 50 characters')
      .toUpperCase(),
  }),
});

export const updateRoleSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
  body: z.object({
    name: z
      .string()
      .min(1, 'Name cannot be empty')
      .max(50, 'Name must be at most 50 characters')
      .toUpperCase(),
  }),
});

// Common schemas
export const idParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a number'),
  }),
});

export const paginationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .pipe(z.number().int().positive()),
    pageSize: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 10))
      .pipe(z.number().int().positive().max(100)),
  }),
});

// Type inference
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type AssignRolesInput = z.infer<typeof assignRolesSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
