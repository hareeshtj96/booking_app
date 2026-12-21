import { Seat } from '../types/booking';

type Props = {
    seats: Seat[];
    selected: number[];
    disabled: boolean;
    onSeatClick: (seatNumber: number) => void;
};

const statusText = {
    available: 'Available',
    held: 'On Hold',
    booked: 'Booked',
};

export default function SeatGrid({ seats, selected, disabled, onSeatClick }: Props) {
    const getSeatClass = (seat: Seat) => {
        if (selected.includes(seat.seatNumber)) return 'bg-blue-600 text-white';
        if (seat.status === 'booked') return 'bg-red-500 text-white cursor-not-allowed';
        if (seat.status === 'held') return 'bg-yellow-400 text-black cursor-not-allowed';
        return 'bg-green-600 text-white hover:bg-green-700';
    };

    return (
        <div className="mb-6 grid grid-cols-5 gap-3 sm:grid-cols-6">
            {seats.map((seat) => (
                <button
                    key={seat.seatNumber}
                    onClick={() => onSeatClick(seat.seatNumber)}
                    disabled={disabled || seat.status !== 'available'}
                    className={`rounded-lg p-3 text-center ${getSeatClass(seat)}`}
                >
                    <div className="font-semibold">{seat.seatNumber}</div>
                    <div className="text-xs">
                        {selected.includes(seat.seatNumber) ? 'Selected' : statusText[seat.status]}
                    </div>
                </button>
            ))}
        </div>
    );
}