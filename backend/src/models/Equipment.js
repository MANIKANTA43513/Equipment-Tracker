import mongoose from 'mongoose';

export const STATUSES = ['Available', 'In Use', 'Maintenance'];

const text = (maxlength) => ({ type: String, required: true, trim: true, maxlength });

const schema = new mongoose.Schema(
  {
    name: text(100),
    type: text(60),
    status: { type: String, enum: STATUSES, default: 'Available' },
  },
  { timestamps: true, versionKey: false },
);

export const Equipment = mongoose.model('Equipment', schema);
