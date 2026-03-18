import mongoose from 'mongoose';

const routineItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true },
    details: [{ type: String, trim: true }],
  },
  { _id: false },
);

const planSchema = new mongoose.Schema(
  {
    userProfile: {
      weight: { type: Number, required: true, min: 30, max: 300 },
      height: { type: Number, required: true, min: 120, max: 230 },
      age: { type: Number, required: true, min: 14, max: 100 },
      goal: { type: String, required: true, trim: true },
      level: { type: String, required: true, trim: true },
    },
    planName: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    recommendations: [{ type: String, trim: true }],
    weeklyRoutine: [routineItemSchema],
    diet: [routineItemSchema],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const Plan = mongoose.model('Plan', planSchema);
