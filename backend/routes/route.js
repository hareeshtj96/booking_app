import express from 'express';
const router = express.Router();
import { getSeats } from '../controller/controller.js';

// Routes

// GET /seats
router.get('/seats', getSeats);

// POST /hold
router.post('/holds',)

export default router;