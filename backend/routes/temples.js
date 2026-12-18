import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Temple from '../models/Temple.js';
import Booking from '../models/Booking.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();

const storage = multer.diskStorage({
  destination: 'uploads',
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /image\/(png|jpe?g|webp)/.test(file.mimetype)),
});

const parseJSON = (v, fallback) => {
  try { return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};

// Public: list / search temples
router.get('/', async (req, res) => {
  const { q } = req.query;
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { location: new RegExp(q, 'i') }] } : {};
  res.json(await Temple.find(filter).sort('-createdAt'));
});

// Organizer: own temples (must be before /:id)
router.get('/mine/list', protect, allow('organizer'), async (req, res) => {
  res.json(await Temple.find({ organizer: req.user.id }).sort('-createdAt'));
});

router.get('/:id', async (req, res) => {
  try {
    const temple = await Temple.findById(req.params.id).populate('organizer', 'name');
    if (!temple) return res.status(404).json({ message: 'Temple not found' });
    res.json(temple);
  } catch {
    res.status(400).json({ message: 'Invalid temple id' });
  }
});

router.post('/', protect, allow('organizer'), upload.single('image'), async (req, res) => {
  try {
    const { name, location, description, openTime, closeTime } = req.body;
    if (!name || !location) return res.status(400).json({ message: 'Name and location are required' });
    const categories = parseJSON(req.body.categories, []);
    if (!categories.length) return res.status(400).json({ message: 'Add at least one darshan category' });
    const temple = await Temple.create({
      name, location, description, openTime, closeTime,
      categories, services: parseJSON(req.body.services, []),
      image: req.file ? `/uploads/${req.file.filename}` : '',
      organizer: req.user.id,
    });
    res.status(201).json(temple);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.put('/:id', protect, allow('organizer'), upload.single('image'), async (req, res) => {
  try {
    const temple = await Temple.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!temple) return res.status(404).json({ message: 'Temple not found' });
    const { name, location, description, openTime, closeTime } = req.body;
    Object.assign(temple, { name, location, description, openTime, closeTime });
    if (req.body.categories) temple.categories = parseJSON(req.body.categories, temple.categories);
    if (req.body.services) temple.services = parseJSON(req.body.services, temple.services);
    if (req.file) temple.image = `/uploads/${req.file.filename}`;
    await temple.save();
    res.json(temple);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete('/:id', protect, allow('organizer'), async (req, res) => {
  const temple = await Temple.findOneAndDelete({ _id: req.params.id, organizer: req.user.id });
  if (!temple) return res.status(404).json({ message: 'Temple not found' });
  await Booking.deleteMany({ temple: temple._id });
  if (temple.image) fs.unlink(path.join(process.cwd(), temple.image), () => {});
  res.json({ message: 'Temple deleted' });
});

export default router;
