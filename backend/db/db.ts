import mongoose from 'mongoose';
import Seat from "../models/seat.model";

export async function connectDB() {
    try {
        if (!process.env.DB_URL) {
            throw new Error('Database url not found');
        }

        await mongoose.connect(process.env.DB_URL);
        console.log('Mongodb connected');

        await createSeats();
    } catch (error) {
        console.error('Error connecting the database:', error);
        process.exit(1);
    }
}

// Creating 30 seats initially
async function createSeats() {
    const count = await Seat.countDocuments();

    if (count === 0) {
        const seats = Array.from({ length: 30 }, (_, i) => ({ seatNumber: i + 1 }));
        await Seat.insertMany(seats);

    }
}