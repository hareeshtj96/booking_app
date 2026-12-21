import { ApiResponse, Hold, Seat } from '../types/booking';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// GET /seats
export async function getSeats(): Promise<Seat[]> {
    const res = await fetch(`${API_URL}/seats`);
    const result: ApiResponse<Seat[]> = await res.json();

    return result.success && result.data ? result.data : [];
}

// POST /holds
export async function holdSeats(userId: string, seats: number[]): Promise<ApiResponse<{ _id: string }>> {
    const res = await fetch(`${API_URL}/holds`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, seats }),
    });

    return res.json();
}

// GET /holds/:id
export async function getHold(id: string): Promise<Hold | null> {
    const res = await fetch(`${API_URL}/holds/${id}`);
    const result = await res.json();

    if (!result.success || result.data.status !== 'active') {
        return null;
    }

    return {
        id: result.data.id,
        seats: result.data.seats,
        endTime: Date.now() + result.data.remainingSeconds * 1000,
    };
}

// POST /holds/:id/confirm
export async function confirmHold(id: string, userId: string): Promise<ApiResponse<unknown>> {
    const res = await fetch(`${API_URL}/holds/${id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
    });

    return res.json();
}