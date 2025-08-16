import express from 'express';
import publishRouter from './routes/publish.js';

const app = express();
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/publish', publishRouter);

const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`Hybrid Publisher listening on :${port}`));
