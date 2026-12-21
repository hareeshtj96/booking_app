# Seat Booking Platform

A simple app to view and book seats for an event. There are 30 seats. A user can hold up to 4 seats for 2 minutes and confirm the booking before the time runs out.

## Tech Stack

- Frontend: Next.js, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: MongoDB (Mongoose)

## Project Structure

```
backend/    Express API
frontend/   Next.js app
```

## How to Run

You need Node.js 20 or above and a MongoDB database (local or Atlas).

### Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```
DB_URL=mongodb://localhost:27017/seat-booking
PORT=5000
```

Start the server:

```bash
npm start
```

The 30 seats are created automatically the first time the server starts (only if the seats collection is empty).

### Frontend

```bash
cd frontend
npm install
```

Create a `.env.local` file in the `frontend` folder:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the app:

```bash
npm run dev
```

Open http://localhost:3000

## APIs

| Method | Route              | Body                        | Description                  |
| ------ | ------------------ | --------------------------- | ---------------------------- |
| GET    | /seats             | -                           | List of 30 seats with status |
| POST   | /holds             | `{ userId, seats: [1, 2] }` | Hold seats for 2 minutes     |
| GET    | /holds/:id         | -                           | Hold details and time left   |
| POST   | /holds/:id/confirm | `{ userId }`                | Confirm the booking          |

## Assumptions

- There is only one event with 30 seats.
- There is no login. The frontend creates a random user id and saves it in localStorage. This id is used to check that only the person who made the hold can confirm it. A different browser or an incognito window counts as a different user.
- A hold expires after 2 minutes. There is no background job for this. When seats are fetched or someone tries to hold them, a held seat whose time has passed is treated as available.
- If even one of the selected seats is not available, the whole request fails and no seats are held.
- To stop two people from getting the same seat, the hold is a single `updateMany` that only matches free seats. MongoDB updates each document atomically, so only one request can take a seat. If a request gets fewer seats than it asked for, it releases them and returns 409.
- On confirm, the hold is first marked as confirmed in one atomic update, so the same hold cannot be confirmed twice.
- The timer uses the remaining time from the server, so refreshing the page shows the correct time left.
- The seat list on the frontend refreshes every 3 seconds (polling).
- There is no option to cancel a hold or a booking. A hold that is not confirmed simply expires.

## Reset Seats

To make all seats available again, drop the `seats` and `holds` collections and restart the backend.

## What I Would Add With More Time

- WebSockets can be implemented
- Proper login for users
