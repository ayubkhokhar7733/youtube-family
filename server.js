import http from 'http';
import fs from 'fs';
import path from 'path';
import { URL } from 'url';

import loginHandler from './api/login.js';
import channelsHandler from './api/channels.js';
import usersHandler from './api/users.js';
import runsHandler from './api/runs.js';
import triggerHandler from './api/trigger.js';
import uploadHandler from './api/upload.js';
import queueHandler from './api/queue.js';

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(process.cwd(), 'public');

const API_ROUTES = {
  '/api/login': loginHandler,
  '/api/channels': channelsHandler,
  '/api/users': usersHandler,
  '/api/runs': runsHandler,
  '/api/trigger': triggerHandler,
  '/api/upload': uploadHandler,
  '/api/queue': queueHandler,
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function parseBody(req) {
  return new Promise((resolve) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      return resolve({});
    }
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function decorateRes(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(data));
    return res;
  };
  return res;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  if (API_ROUTES[pathname]) {
    req.query = Object.fromEntries(parsedUrl.searchParams.entries());
    req.body = await parseBody(req);
    decorateRes(res);
    try {
      await API_ROUTES[pathname](req, res);
    } catch (err) {
      console.error(`API error on ${pathname}:`, err);
      if (!res.headersSent) {
        res.status(500).json({ error: err.message || 'Internal Server Error' });
      }
    }
    return;
  }

  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Fleet Studio running on port ${PORT}`);
});
