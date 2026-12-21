import mongoose from "mongoose"

const bookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.ObjectId, required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
})

export default booking.model(Booking, bookingSchema)