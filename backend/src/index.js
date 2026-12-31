import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { checkDbConnection } from './db/pool.js';
import { initDb } from './db/initDb.js';
import briefsRouter from './routes/briefs.js';
import { sanitizeErrorMessage } from './utils/errors.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`Origin ${origin} not allowed by CORS`));
        },
        credentials: true,
    })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
    const db = await checkDbConnection();
    res.json({
        status: 'ok',
        service: 'briefready-backend',
        timestamp: new Date().toISOString(),
        database: db.connected ? 'connected' : 'not_connected',
        ...(db.connected ? {} : { databaseNote: db.reason }),
        geminiConfigured: Boolean(
            process.env.GEMINI_API_KEY &&
                process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
        ),
    });
});

app.use('/api/briefs', briefsRouter);

app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    const safeMessage = sanitizeErrorMessage(err.message || 'Internal server error');
    console.error(`[${status}] ${safeMessage}`);
    res.status(status).json({
        error: safeMessage,
        ...(err.code ? { code: err.code } : {}),
    });
});

async function startServer() {
    if (process.env.DATABASE_URL) {
        try {
            await initDb();
        } catch (err) {
            console.warn('Database initialization skipped:', err.message);
        }
    } else {
        console.warn('DATABASE_URL not set. Copy backend/.env.example to backend/.env to enable PostgreSQL.');
    }

    app.listen(PORT, () => {
        console.log(`BriefReady API running on http://localhost:${PORT}`);
    });
}

startServer();
