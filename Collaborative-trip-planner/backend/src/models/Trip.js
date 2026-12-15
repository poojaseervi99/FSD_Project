import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  location: String,
  day: { type: Number, required: true },
  timeSlot: String,
  estimatedCost: { type: Number, default: 0 },
  votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  suggestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const tripSchema = new mongoose.Schema({
  title: { type: String, required: true },
  destination: { type: String, required: true },
  startDate: Date,
  endDate: Date,
  budget: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  itinerary: [activitySchema]
}, { timestamps: true });

export default mongoose.model('Trip', tripSchema);
