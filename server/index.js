// @ts-check
import http from 'node:http';
import { handleNewsApi } from './apiRouter.js';
import { initDatabase } from './db.js';

initDatabase();

const PORT = Number(process.env.PORT) || 5000;

const server = http.createServer((req, res) => {
  handleNewsApi(req, res, () => {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Endpoint not found on ClearView Intelligence API' }));
  });
});

server.listen(PORT, () => {
  console.log(`[ClearView Intelligence Backend] Running on http://localhost:${PORT}`);
  console.log(`[ClearView Intelligence Backend] News endpoints available at /api/intelligence/news/*`);
});
