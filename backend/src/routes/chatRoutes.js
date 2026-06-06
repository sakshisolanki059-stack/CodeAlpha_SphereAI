import express from 'express';
import {
  getConversations,
  createConversation,
  getConversationById,
  sendMessage,
  deleteConversation
} from '../controllers/chatController.js';

const router = express.Router();

router.route('/')
  .get(getConversations)
  .post(createConversation);

router.route('/:id')
  .get(getConversationById)
  .delete(deleteConversation);

router.route('/:id/messages')
  .post(sendMessage);

export default router;
