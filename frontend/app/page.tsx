'use client';

import { useEffect, useState } from 'react';
import Legend from './components/Legend';
import SeatGrid from './components/SeatGrid';
import HoldPanel from './components/HoldPanel';
import { confirmHold, getHold, getSeats, holdSeats } from './lib/api';
import { getSavedHoldId, getUserId, removeHoldId, saveHoldId } from './lib/storage';
import { Hold, Seat } from './types/booking';

const MAX_SEATS = 4;

export default function Home() {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [hold, setHold] = useState<Hold | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // load seats and refresh every 3 seconds
  useEffect(() => {
    const loadSeats = () => {
      getSeats()
        .then(setSeats)
        .catch((error) => console.error('Error occured while fetching seats:', error));
    };

    loadSeats();
    const interval = setInterval(loadSeats, 3000);

    return () => clearInterval(interval);
  }, []);

  // after page refresh, get the hold back with the correct time left
  useEffect(() => {
    const holdId = getSavedHoldId();
    if (!holdId) return;

    getHold(holdId)
      .then((data) => {
        if (data) {
          setHold(data);
          setTimeLeft(Math.ceil((data.endTime - Date.now()) / 1000));
        } else {
          removeHoldId();
        }
      })
      .catch((error) => console.error('Error occured while fetching hold:', error));
  }, []);

  // countdown
  useEffect(() => {
    if (!hold) return;

    const interval = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((hold.endTime - Date.now()) / 1000));
      setTimeLeft(seconds);

      if (seconds === 0) {
        clearInterval(interval);
        setHold(null);
        removeHoldId();
        setMessage('Time is up. Your seats are released.');
        getSeats().then(setSeats);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [hold]);

  const handleSeatClick = (seatNumber: number) => {
    setMessage('');

    if (selected.includes(seatNumber)) {
      setSelected(selected.filter((n) => n !== seatNumber));
      return;
    }

    if (selected.length >= MAX_SEATS) {
      setMessage(`You can select maximum ${MAX_SEATS} seats`);
      return;
    }

    setSelected([...selected, seatNumber]);
  };

  const handleHold = async () => {
    setLoading(true);
    setMessage('');

    try {
      const result = await holdSeats(getUserId(), selected);

      if (result.success && result.data) {
        saveHoldId(result.data._id);

        const data = await getHold(result.data._id);
        if (data) {
          setHold(data);
          setTimeLeft(Math.ceil((data.endTime - Date.now()) / 1000));
        }
      } else {
        setMessage(result.message || 'Could not hold seats');
      }

      setSelected([]);
      setSeats(await getSeats());
    } catch (error) {
      console.error('Error occured while hold seats:', error);
      setMessage('Something went wrong, please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!hold) return;

    setLoading(true);
    setMessage('');

    try {
      const result = await confirmHold(hold.id, getUserId());

      if (result.success) {
        setMessage(`Booking confirmed for seats ${hold.seats.join(', ')}`);
      } else {
        setMessage(result.message || 'Could not confirm booking');
      }

      setHold(null);
      removeHoldId();
      setSeats(await getSeats());
    } catch (error) {
      console.error('Error occured while confirm booking:', error);
      setMessage('Something went wrong, please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Book Your Seats</h1>

      <Legend />

      <SeatGrid
        seats={seats}
        selected={selected}
        disabled={!!hold}
        onSeatClick={handleSeatClick}
      />

      {message && <p className="mb-4 rounded-lg border p-3 text-sm">{message}</p>}

      {hold ? (
        <HoldPanel
          hold={hold}
          timeLeft={timeLeft}
          loading={loading}
          onConfirm={handleConfirm}
        />
      ) : (
        <button
          onClick={handleHold}
          disabled={loading || selected.length === 0}
          className="rounded-lg bg-black px-5 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          Hold Seats ({selected.length}/{MAX_SEATS})
        </button>
      )}
    </main>
  );
}