const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { createProxyServer } = require('http-proxy');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;

// Get Supabase URL from environment variables
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_HOST = SUPABASE_URL.replace('https://', '').replace('http://', '');

console.log('Proxying to Supabase URL:', SUPABASE_URL);
console.log('Supabase Host:', SUPABASE_HOST);

// Enable CORS for all routes
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'apikey', 'x-client-info', 'x-application-name', 'x-client-version']
}));

// Create proxy middleware for REST API
const restProxy = createProxyMiddleware({
  target: SUPABASE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/supabase/rest/v1': '/rest/v1',
  },
  onProxyReq: (proxyReq, req, res) => {
    // Forward all headers
    Object.keys(req.headers).forEach(key => {
      if (req.headers[key]) {
        proxyReq.setHeader(key, req.headers[key]);
      }
    });
    
    // Ensure proper content-type for POST requests
    if (req.method === 'POST' && !proxyReq.getHeader('content-type')) {
      proxyReq.setHeader('content-type', 'application/json');
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    // Add CORS headers to response
    proxyRes.headers['Access-Control-Allow-Origin'] = req.headers.origin || '*';
    proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, apikey, x-client-info, x-application-name, x-client-version';
  },
  onError: (err, req, res) => {
    console.error('REST Proxy error:', err);
    res.status(500).json({ error: 'REST Proxy error occurred' });
  }
});

// Create proxy middleware for Auth API
const authProxy = createProxyMiddleware({
  target: SUPABASE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/supabase/auth/v1': '/auth/v1',
  },
  onProxyReq: (proxyReq, req, res) => {
    Object.keys(req.headers).forEach(key => {
      if (req.headers[key]) {
        proxyReq.setHeader(key, req.headers[key]);
      }
    });
  },
  onProxyRes: (proxyRes, req, res) => {
    proxyRes.headers['Access-Control-Allow-Origin'] = req.headers.origin || '*';
    proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, apikey, x-client-info, x-application-name, x-client-version';
  },
  onError: (err, req, res) => {
    console.error('Auth Proxy error:', err);
    res.status(500).json({ error: 'Auth Proxy error occurred' });
  }
});

// Create proxy middleware for Functions API
const functionsProxy = createProxyMiddleware({
  target: SUPABASE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/supabase/functions/v1': '/functions/v1',
  },
  onProxyReq: (proxyReq, req, res) => {
    Object.keys(req.headers).forEach(key => {
      if (req.headers[key]) {
        proxyReq.setHeader(key, req.headers[key]);
      }
    });
  },
  onProxyRes: (proxyRes, req, res) => {
    proxyRes.headers['Access-Control-Allow-Origin'] = req.headers.origin || '*';
    proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, apikey, x-client-info, x-application-name, x-client-version';
  },
  onError: (err, req, res) => {
    console.error('Functions Proxy error:', err);
    res.status(500).json({ error: 'Functions Proxy error occurred' });
  }
});

// Create proxy middleware for Storage API
const storageProxy = createProxyMiddleware({
  target: SUPABASE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/supabase/storage/v1': '/storage/v1',
  },
  onProxyReq: (proxyReq, req, res) => {
    Object.keys(req.headers).forEach(key => {
      if (req.headers[key]) {
        proxyReq.setHeader(key, req.headers[key]);
      }
    });
  },
  onProxyRes: (proxyRes, req, res) => {
    proxyRes.headers['Access-Control-Allow-Origin'] = req.headers.origin || '*';
    proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, apikey, x-client-info, x-application-name, x-client-version';
  },
  onError: (err, req, res) => {
    console.error('Storage Proxy error:', err);
    res.status(500).json({ error: 'Storage Proxy error occurred' });
  }
});

// WebSocket proxy for Realtime
const wss = new WebSocket.Server({ server, path: '/supabase/realtime/v1' });

wss.on('connection', (ws, req) => {
  console.log('WebSocket connection established');
  
  const targetUrl = `wss://${SUPABASE_HOST}/realtime/v1`;
  const targetWs = new WebSocket(targetUrl, {
    headers: req.headers
  });
  
  ws.on('message', (data) => {
    if (targetWs.readyState === WebSocket.OPEN) {
      targetWs.send(data);
    }
  });
  
  targetWs.on('message', (data) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  });
  
  ws.on('close', () => {
    targetWs.close();
  });
  
  targetWs.on('close', () => {
    ws.close();
  });
  
  targetWs.on('error', (err) => {
    console.error('Target WebSocket error:', err);
    ws.close();
  });
  
  ws.on('error', (err) => {
    console.error('Client WebSocket error:', err);
    targetWs.close();
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Supabase proxy is running',
    target: SUPABASE_URL,
    endpoints: {
      rest: '/supabase/rest/v1',
      auth: '/supabase/auth/v1',
      functions: '/supabase/functions/v1',
      storage: '/supabase/storage/v1',
      realtime: 'wss://your-domain.com/supabase/realtime/v1'
    },
    timestamp: new Date().toISOString()
  });
});

// Route specific Supabase services
app.use('/supabase/rest/v1', restProxy);
app.use('/supabase/auth/v1', authProxy);
app.use('/supabase/functions/v1', functionsProxy);
app.use('/supabase/storage/v1', storageProxy);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Supabase Proxy Server',
    version: '2.0.0',
    endpoints: {
      health: '/health',
      rest: '/supabase/rest/v1',
      auth: '/supabase/auth/v1',
      functions: '/supabase/functions/v1',
      storage: '/supabase/storage/v1',
      realtime: 'wss://your-domain.com/supabase/realtime/v1'
    },
    usage: 'Replace your Supabase URL with this proxy URL in your app'
  });
});

// Handle preflight requests
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, apikey, x-client-info, x-application-name, x-client-version');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

server.listen(PORT, () => {
  console.log(`🚀 Supabase Proxy Server running on port ${PORT}`);
  console.log(`📡 Proxying requests to: ${SUPABASE_URL}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 REST API: http://localhost:${PORT}/supabase/rest/v1`);
  console.log(`🔐 Auth API: http://localhost:${PORT}/supabase/auth/v1`);
  console.log(`⚡ Functions: http://localhost:${PORT}/supabase/functions/v1`);
  console.log(`📁 Storage: http://localhost:${PORT}/supabase/storage/v1`);
  console.log(`🔄 Realtime: ws://localhost:${PORT}/supabase/realtime/v1`);
});