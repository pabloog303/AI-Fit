import { Router } from 'express';
import {
	chatController,
	clearChatHistoryController,
	getChatHistoryController,
} from '../controllers/chat.controller.js';

const router = Router();

router.get('/', getChatHistoryController);
router.delete('/', clearChatHistoryController);
router.post('/', chatController);

export default router;