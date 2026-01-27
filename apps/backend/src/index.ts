import express from 'express';
import cors from 'cors';
import tradesRouter from './routes/trades.routes.js';
import { config } from "./config.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
    origin: config.FRONTEND_URL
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
