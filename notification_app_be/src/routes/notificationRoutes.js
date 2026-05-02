import { Router } from 'express';
import {
  getNotifications,
  getPriorityNotifications
} from '../controllers/notificationController.js';

const router = Router();

router.get('/notifications/priority', getPriorityNotifications);
router.get('/notifications', getNotifications);

export default router;

