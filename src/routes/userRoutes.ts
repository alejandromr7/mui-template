import { Router } from 'express';
import { userController } from '../controllers';
import { validate } from '../middlewares';
import {
  createUserSchema,
  updateUserSchema,
  assignRolesSchema,
  removeRoleSchema,
  idParamSchema,
} from '../utils/schemas';

const router = Router();

router.get('/', userController.findAll);

router.get('/:id', validate(idParamSchema), userController.findById);

router.post('/', validate(createUserSchema), userController.create);

router.patch('/:id', validate(updateUserSchema), userController.update);

router.delete('/:id', validate(idParamSchema), userController.delete);

router.post('/:id/roles', validate(assignRolesSchema), userController.assignRoles);

router.delete(
  '/:id/roles/:roleId',
  validate(removeRoleSchema),
  userController.removeRole
);

export default router;
