import mongoose from 'mongoose';

const holdSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    seats: [{ type: Number, required: true }],
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: ['active', 'confirmed', 'expired'], default: 'active' }
}, { timestamps: true });

export default mongoose.model('Hold', holdSchema);