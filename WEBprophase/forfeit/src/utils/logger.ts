import pino from 'pino';
import path from 'path';

const logPath = path.join(process.cwd(), 'logs', 'errors.log');

export const logger = pino(
  {
    level: 'error',
    timestamp: () => `,"time":"${new Date().toISOString()}"`,
  },
  pino.destination(logPath)
);