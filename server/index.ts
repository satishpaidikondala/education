import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT ?? 3001);
const app = createApp();

// Serve production Vite build when available
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`DSA Curriculum & Study Planner API listening on http://localhost:${PORT}`);
});
