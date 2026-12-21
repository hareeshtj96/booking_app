import mongoose from 'mongoose';
import dotenv from 'dotenv';

export async function connectDB() {
    try {
        if (!process.env.DB_URL) {
            console.error('Database url not found');
        }

        await mongoose.connect(process.env.DB_URL);
        console.log('Mongodb connected');
    } catch (error) {
        console.error('Error connecting the database:', error);
        process.exit(1);
    }
}