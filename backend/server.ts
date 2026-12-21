import express from 'express';
import 'dotenv/config';
import router from './routes/route.js';
import { connectDB } from './db/db.js';
import cors from 'cors';

const app = express();

// middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/', router);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`App is listening on port ${PORT}`)
    });
});