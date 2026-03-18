import { Router } from 'express';
import { getUserProfileController, upsertUserProfileController } from '../controllers/user-profile.controller.js';

const router = Router();

router.get('/', getUserProfileController);
router.put('/', upsertUserProfileController);

export default router;