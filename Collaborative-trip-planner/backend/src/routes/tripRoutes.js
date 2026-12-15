import express from 'express';
import {
  createTrip,
  getMyTrips,
  inviteMember,
  addActivity,
  toggleVoteActivity,
  getBudgetSummary,
} from '../controllers/tripController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All trip routes require a valid login token
router.use(protect);

router.route('/').post(createTrip).get(getMyTrips);
router.post('/:id/invite', inviteMember);
router.post('/:id/activities', addActivity);
router.put('/:id/activities/:activityId/vote', toggleVoteActivity);
router.get('/:id/budget-summary', getBudgetSummary);

export default router;
