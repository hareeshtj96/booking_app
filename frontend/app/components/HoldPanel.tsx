import { Hold } from '../types/booking';

type Props = {
    hold: Hold;
    timeLeft: number;
    loading: boolean;
    onConfirm: () => void;
};

export default function HoldPanel({ hold, timeLeft, loading, onConfirm }: Props) {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = String(timeLeft % 60).padStart(2, '0');

    return (
        <div className="rounded-lg border p-4">
            <p className="mb-1">Seats on hold: {hold.seats.join(', ')}</p>
            <p className="mb-4">
                Time left: <span className="font-bold">{minutes}:{seconds}</span>
            </p>
            <button
                onClick={onConfirm}
                disabled={loading}
                className="rounded-lg bg-black px-5 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
                Confirm Booking
            </button>
        </div>
    );
}