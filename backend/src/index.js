import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'briefready-backend' });
});

app.listen(PORT, () => {
    console.log(`BriefReady API running on http://localhost:${PORT}`);
});