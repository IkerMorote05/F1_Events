import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { services } from '../config/services.js';

const router = Router();

// API principal
router.use('/main', createProxyMiddleware({
  target: services.main,
  changeOrigin: true,
  pathRewrite: { '^/': '/api/' }
}));

// API de inteligencia artificial
router.use('/ai', createProxyMiddleware({
  target: services.ai,
  changeOrigin: true,
  pathRewrite: { '^/': '/api/' }
}));

export default router;