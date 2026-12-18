import { Router } from 'express';
import User from '../models/User.js';
import Temple from '../models/Temple.js';
import Booking from '../models/Booking.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('admin'));

router.get('/stats', async (req, res) => {
  const roles = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
  const money = await Booking.aggregate([
    { $group: { _id: null, bookings: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
  ]);
  res.json({
    users: Object.fromEntries(roles.map((r) => [r._id, r.count])),
    temples: await Temple.countDocuments(),
    bookings: money[0]?.bookings || 0,
    revenue: money[0]?.revenue || 0,
  });
});

router.get('/users', async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : { role: { $ne: 'admin' } };
  res.json(await User.find(filter).select('-password').sort('-createdAt'));
});

router.put('/users/:id', async (req, res) => {
  const { name, phone, email } = req.body;
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: { $ne: 'admin' } },
    { name, phone, email },
    { new: true, runValidators: true }
  ).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

router.delete('/users/:id', async (req, res) => {
  const user = await User.findOneAndDelete({ _id: req.params.id, role: { $ne: 'admin' } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted' });
});

router.get('/bookings', async (req, res) => {
  res.json(await Booking.find().populate('temple', 'name').sort('-createdAt').limit(100));
});

export default router;
