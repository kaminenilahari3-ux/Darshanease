import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    devotee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    temple: { type: mongoose.Schema.Types.ObjectId, ref: 'Temple', required: true, index: true },
    devoteeName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    visitDate: { type: Date, required: true },
    category: { type: String, required: true },
    pricePerTicket: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, max: 10 },
    convenienceCharge: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
