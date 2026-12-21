export type SeatStatus = 'available' | 'held' | 'booked';

export type Seat = {
    seatNumber: number;
    status: SeatStatus;
};

export type Hold = {
    id: string;
    seats: number[];
    endTime: number;
};

export type ApiResponse<T> = {
    success: boolean;
    message?: string;
    data?: T;
};