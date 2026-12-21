import express from 'express'
const app = express();
import router from './routes/route.js';

// middleware
app.use(express.json());

// Routes
app.use('/', router);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`App is listening on port ${PORT}`)
});