import { Router } from 'express';
import {
  createPlanController,
  getPlanByIdController,
  getPlansController,
} from '../controllers/plan.controller.js';

const router = Router();

router.get('/', getPlansController);
router.get('/:id', getPlanByIdController);
router.post('/', createPlanController);

export default router;
