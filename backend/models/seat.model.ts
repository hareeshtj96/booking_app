import mongoose from "mongoose"

const seatSchema = new mongoose.Schema({
    seatNumber: { type: Number, required: true, unique: true },
    status: { type: String, enum: ['available', 'held', 'booked'], default: 'available' },
    holdId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hold', default: null },
    holdExpiresAt: { type: Date, default: null }
});

export default mongoose.model('Seat', seatSchema);