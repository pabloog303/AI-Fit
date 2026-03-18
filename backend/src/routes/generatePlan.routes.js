import { Router } from 'express';
import { generatePlanController } from '../controllers/generatePlan.controller.js';

const router = Router();

router.post('/', generatePlanController);

export default router;
