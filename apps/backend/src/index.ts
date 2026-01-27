import express from 'express';
import cors from 'cors';
import tradesRouter from './routes/trades.routes.js';
import { config } from "./config.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);

        // Allow any localhost or 127.0.0.1 origin (any port)
        if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
            return callback(null, true);
        }

        callback(new Error('Not allowed by CORS'));
    }
}));
app.use(express.json());

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
});

// API Routes
app.use('/api/trades', tradesRouter);

app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
