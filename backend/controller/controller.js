import express from 'express';
import Booking from '../models/model.Schema.js';

export const getSeats = async (req, res) => {
    try {
        const seats = Booking.find();

        if (!seats) {
            throw new Error('Seats not Available')
        };

        res.status(200).json({
            success: true,
            data: seats
        })

    } catch (error) {
        console.error('Error occured while fetching details:', error);
    }
};


// POST /holds
export const holdSeats = async (req, res) => {
    try {

    } catch (error) {
        console.error('Error occured while hold seats:', error);
    }
}
