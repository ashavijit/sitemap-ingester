import express from 'express';
import dotenv from 'dotenv';
import newsRoutes from './routes/newsRoutes.js';

dotenv.config();

const app = express();

app.use(express.json());

app.use('/api', newsRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

export default app;