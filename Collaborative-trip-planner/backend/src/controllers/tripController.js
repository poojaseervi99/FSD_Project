import Trip from '../models/Trip.js';
import User from '../models/User.js';

// @desc    Create a new collaborative trip
// @route   POST /api/trips
export const createTrip = async (req, res) => {
  try {
    const { title, destination, startDate, endDate, budget } = req.body;

    const trip = await Trip.create({
      title,
      destination,
      startDate,
      endDate,
      budget,
      createdBy: req.user._id,
      members: [req.user._id], // Creator is automatically a member
    });

    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all trips for the logged-in user
// @route   GET /api/trips
export const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ members: req.user._id })
      .populate('members', 'name email')
      .populate('createdBy', 'name email');

    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Invite a collaborator by email
// @route   POST /api/trips/:id/invite
export const inviteMember = async (req, res) => {
  try {
    const { email } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    const userToInvite = await User.findOne({ email });
    if (!userToInvite) {
      return res.status(404).json({ message: 'No user found with that email' });
    }

    // Prevent duplicate members
    if (trip.members.includes(userToInvite._id)) {
      return res.status(400).json({ message: 'User is already a trip member' });
    }

    trip.members.push(userToInvite._id);
    await trip.save();

    res.json({ message: `${userToInvite.name} added to the trip`, trip });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new activity to the trip itinerary
// @route   POST /api/trips/:id/activities
export const addActivity = async (req, res) => {
  try {
    const { title, location, day, timeSlot, estimatedCost } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    const newActivity = {
      title,
      location,
      day,
      timeSlot,
      estimatedCost: estimatedCost || 0,
      suggestedBy: req.user._id,
      votes: [req.user._id], // Auto-upvote by the person suggesting it
    };

    trip.itinerary.push(newActivity);
    await trip.save();

    res.status(201).json(trip.itinerary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle vote (upvote/unvote) on an itinerary activity
// @route   PUT /api/trips/:id/activities/:activityId/vote
export const toggleVoteActivity = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    const activity = trip.itinerary.id(req.params.activityId);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    const userIdStr = req.user._id.toString();
    const voteIndex = activity.votes.findIndex((id) => id.toString() === userIdStr);

    if (voteIndex === -1) {
      activity.votes.push(req.user._id); // Add vote
    } else {
      activity.votes.splice(voteIndex, 1); // Remove vote
    }

    await trip.save();
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Smart Summary: Calculate total itinerary cost & per-person split
// @route   GET /api/trips/:id/budget-summary
export const getBudgetSummary = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    const totalEstimatedCost = trip.itinerary.reduce(
      (sum, item) => sum + (item.estimatedCost || 0),
      0
    );
    const memberCount = trip.members.length || 1;
    const perPersonShare = Number((totalEstimatedCost / memberCount).toFixed(2));
    const remainingBudget = trip.budget - totalEstimatedCost;

    res.json({
      tripTitle: trip.title,
      overallBudget: trip.budget,
      totalEstimatedCost,
      remainingBudget,
      memberCount,
      perPersonShare,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
