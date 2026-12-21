import { Request, Response } from "express";
import mongoose from "mongoose";
import Seat from '../models/seat.model.js';
import Hold from '../models/hold.model.js';

const HOLD_TIME = 2 * 60 * 1000;
const MAX_SEATS = 4;

// GET /seats
export const getSeatsController = async (req: Request, res: Response): Promise<void> => {
    try {
        const now = new Date();
        const seats = await Seat.find().sort({ seatNmber: 1 });

        const data = seats.map((seat) => {
            const isExpired = seat.status === "held" && seat.holdExpiresAt && seat.holdExpiresAt < now;

            return {
                seatNumber: seat.seatNumber,
                status: isExpired ? 'avaiable' : seat.status,
            };
        });

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error('Error occured while fetching seats:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch seats' });
    }
}

// POST /holds
export const holdSeatsController = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId, seats } = req.body;

        if (!userId) {
            res.status(400).json({ success: false, message: "UserId is required" })
        }

        if (!Array.isArray(seats) || seats.length === 0) {
            res.status(400).json({ success: false, message: 'Select at least one seat' });
            return;
        }

        if (seats.length > MAX_SEATS) {
            res.status(400).json({ success: false, message: `You can hold maximum ${MAX_SEATS} seats` });
            return;
        }

        if (new Set(seats).size !== seats.length) {
            res.status(400).json({ success: false, message: 'Duplicate seats selected' });
            return;
        }

        const now = new Date();
        const expiresAt = new Date(now.getTime() + HOLD_TIME);
        const holdId = new mongoose.Types.ObjectId();

        // free seats will be updated
        const result = await Seat.updateMany(
            {
                seatNumber: { $in: seats },
                $or: [
                    { status: 'available' },
                    { status: 'held', holdExpiresAt: { $lt: now } }
                ]
            },
            { status: 'held', holdId: holdId, holdExpiresAt: expiresAt }
        );

        // If seats not free, release seats taken
        if (result.modifiedCount !== seats.length) {
            await Seat.updateMany(
                { holdId: holdId },
                { status: 'available', holdId: null, holdExpiresAt: null }
            );

            res.status(409).json({ success: false, message: 'Some seats are not available' });
            return;
        }

        const hold = await Hold.create({ _id: holdId, userId, seats, expiresAt });

        res.status(201).json({
            success: true,
            data: hold
        });
    } catch (error) {
        console.error('Error occured while hold seats:', error);
        res.status(500).json({ success: false, message: 'Failed to hold seats' });
    }
}

// GET /holds/:id
export const getHoldController = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid hold id' });
            return;
        }

        const hold = await Hold.findById(id);

        if (!hold) {
            res.status(404).json({ success: false, message: 'Hold not found' });
            return;
        }

        const remainingMs = Math.max(0, hold.expiresAt.getTime() - Date.now());

        let status: string = hold.status;
        if (status === 'active' && remainingMs === 0) {
            status = 'expired';
        }

        res.status(200).json({
            success: true,
            data: {
                id: hold._id,
                seats: hold.seats,
                status: status,
                expiresAt: hold.expiresAt,
                remainingSeconds: Math.floor(remainingMs / 1000)
            }
        });

    } catch (error) {
        console.error('Error occured while fetching hold:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch hold' });
    }
}


// POST /holds/:id/confirm
export const confirmHoldController = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { userId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid hold id' });
            return;
        }

        const hold = await Hold.findById(id);

        if (!hold) {
            res.status(404).json({ success: false, message: 'Hold not found' });
            return;
        }

        if (hold.userId !== userId) {
            res.status(403).json({ success: false, message: 'You cannot confirm this hold' });
            return;
        }

        if (hold.status === 'confirmed') {
            res.status(400).json({ success: false, message: 'Hold already confirmed' });
            return;
        }

        const now = new Date();

        if (hold.expiresAt < now) {
            res.status(400).json({ success: false, message: 'Hold has expired' });
            return;
        }

        // mark the hold confirmed first
        const updatedHold = await Hold.findOneAndUpdate(
            { _id: id, status: 'active', expiresAt: { $gt: now } },
            { status: 'confirmed' },
            { new: true }
        );

        if (!updatedHold) {
            res.status(400).json({ success: false, message: 'Hold expired or already confirmed' });
            return;
        }

        const result = await Seat.updateMany(
            { holdId: hold._id, status: 'held' },
            { status: 'booked' }
        );

        // a seat was taken by someone else right at expiry, undo this booking
        if (result.modifiedCount !== hold.seats.length) {
            await Seat.updateMany(
                { holdId: hold._id, status: 'booked' },
                { status: 'available', holdId: null, holdExpiresAt: null }
            );
            await Hold.findByIdAndUpdate(id, { status: 'expired' });

            res.status(400).json({ success: false, message: 'Hold has expired' });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Booking confirmed',
            data: updatedHold
        });

    } catch (error) {
        console.error('Error occured while confirm booking:', error);
        res.status(500).json({ success: false, message: 'Failed to confirm booking' });
    }
}