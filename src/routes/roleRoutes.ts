import { Router } from 'express';
import { roleController } from '../controllers';
import { validate } from '../middlewares';
import { createRoleSchema, updateRoleSchema, idParamSchema } from '../utils/schemas';

const router = Router();

router.get('/', roleController.findAll);

router.get('/:id', validate(idParamSchema), roleController.findById);

router.post('/', validate(createRoleSchema), roleController.create);

router.patch('/:id', validate(updateRoleSchema), roleController.update);

router.delete('/:id', validate(idParamSchema), roleController.delete);

export default router;
