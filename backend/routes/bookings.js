import { Router } from 'express';
import Booking from '../models/Booking.js';
import Temple from '../models/Temple.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
const CONVENIENCE_RATE = 0.05; // 5% convenience charge

// Devotee: create booking (total is calculated on the server)
router.post('/', protect, allow('devotee'), async (req, res) => {
  try {
    const { templeId, category, quantity, devoteeName, phone, email, visitDate } = req.body;
    const qty = Number(quantity);
    if (!templeId || !category || !devoteeName || !phone || !email || !visitDate)
      return res.status(400).json({ message: 'Please fill all booking details' });
    if (!Number.isInteger(qty) || qty < 1 || qty > 10)
      return res.status(400).json({ message: 'Tickets must be between 1 and 10' });
    if (new Date(visitDate) < new Date(new Date().toDateString()))
      return res.status(400).json({ message: 'Visit date cannot be in the past' });

    const temple = await Temple.findById(templeId);
    if (!temple) return res.status(404).json({ message: 'Temple not found' });
    const cat = temple.categories.find((c) => c.name === category);
    if (!cat) return res.status(400).json({ message: 'Invalid darshan category' });

    const subtotal = cat.price * qty;
    const convenienceCharge = Math.round(subtotal * CONVENIENCE_RATE * 100) / 100;
    const booking = await Booking.create({
      devotee: req.user.id, temple: temple._id, devoteeName, phone, email, visitDate,
      category: cat.name, pricePerTicket: cat.price, quantity: qty,
      convenienceCharge, totalAmount: subtotal + convenienceCharge,
    });
    res.status(201).json(booking);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Devotee: booking history
router.get('/my', protect, allow('devotee'), async (req, res) => {
  res.json(await Booking.find({ devotee: req.user.id }).populate('temple', 'name location').sort('-createdAt'));
});

// Organizer: bookings for own temples
router.get('/organizer', protect, allow('organizer'), async (req, res) => {
  const ids = (await Temple.find({ organizer: req.user.id }).select('_id')).map((t) => t._id);
  res.json(await Booking.find({ temple: { $in: ids } }).populate('temple', 'name').sort('-createdAt'));
});

// Organizer: stats using MongoDB aggregation
router.get('/organizer/stats', protect, allow('organizer'), async (req, res) => {
  const ids = (await Temple.find({ organizer: req.user.id }).select('_id')).map((t) => t._id);
  const stats = await Booking.aggregate([
    { $match: { temple: { $in: ids } } },
    { $group: { _id: '$temple', bookings: { $sum: 1 }, tickets: { $sum: '$quantity' }, revenue: { $sum: '$totalAmount' } } },
    { $lookup: { from: 'temples', localField: '_id', foreignField: '_id', as: 'temple' } },
    { $unwind: '$temple' },
    { $project: { _id: 0, name: '$temple.name', bookings: 1, tickets: 1, revenue: 1 } },
    { $sort: { revenue: -1 } },
  ]);
  res.json(stats);
});

export default router;
