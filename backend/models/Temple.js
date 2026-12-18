import mongoose from 'mongoose';

const templeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    openTime: { type: String, default: '06:00' },
    closeTime: { type: String, default: '20:00' },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    categories: [{ name: { type: String, required: true }, price: { type: Number, required: true, min: 0 } }],
    services: [{ name: String, description: String }],
  },
  { timestamps: true }
);

templeSchema.index({ name: 'text', location: 'text' });

export default mongoose.model('Temple', templeSchema);
