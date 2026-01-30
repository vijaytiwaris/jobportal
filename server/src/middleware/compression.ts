// Compression middleware

import compression, { CompressionOptions } from 'compression';
import { RequestHandler } from 'express';

export const compressionMiddleware: RequestHandler = compression({
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
});

