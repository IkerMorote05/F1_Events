import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import apiRoutes from './routes/api.routes.js';



const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL
}));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiRoutes);

app.listen(process.env.PORT || 3000, () => {
  console.log('API Gateway running on port 3000');
});