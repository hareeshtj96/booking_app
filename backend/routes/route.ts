import express from 'express';
import { getSeatsController, holdSeatsController, getHoldController, confirmHoldController } from '../controller/controller';

const router = express.Router();

// Routes

// GET /seats
router.get('/seats', getSeatsController);

// POST /holds
router.post('/holds', holdSeatsController);

// GET /holds/:id
router.get('/holds/:id', getHoldController);

// POST /holds/:id/confirm
router.post('/holds/:id/confirm', confirmHoldController);

export default router;