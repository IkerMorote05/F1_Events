import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

export const services = {
  main: process.env.MAIN_API,
  ai: process.env.AI_API
};