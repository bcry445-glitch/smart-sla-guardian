const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { calculateUrgency } = require('./triageEngine');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

let activeIncidents = [];

// WebSocket Connection Event
io.on('connection', (socket) => {
  console.log('⚡ Client connected to Triage Stream:', socket.id);
  // Send existing queue to newly connected client
  socket.emit('initial_queue', activeIncidents);
});

// Phase 1 Endpoint: Ingest incoming Webhook payloads (Zendesk / Linear simulation)
app.post('/api/webhooks/incident', (request, response) => {
  const payload = request.body;
  
  // Dynamic SLA Urgency Scoring
  const triageData = calculateUrgency(payload);
  
  const incident = {
    id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
    title: payload.title || 'System Error Reported',
    statusCode: payload.statusCode || 500,
    customerTier: payload.customerTier || 'free',
    service: payload.service || 'Core API',
    endpoint: payload.endpoint || '/api/v1/auth',
    timestamp: new Date().toISOString(),
    ...triageData
  };

  activeIncidents.unshift(incident); // Push to top of queue
  
  // Broadcast real-time incident update over WebSockets
  io.emit('new_incident', incident);

  return response.status(201).json({ status: 'Ingested & Triaged', incident });
});

// Phase 3 Endpoint: 1-Click Diagnostic Trigger (API Health check simulation)
app.post('/api/diagnostics/ping', (request, response) => {
  const { endpoint } = request.body;
  const latency = Math.floor(Math.random() * 150) + 15; // Mock response latency
  const status = Math.random() > 0.15 ? 200 : 502; // 85% success chance

  return response.json({
    targetEndpoint: endpoint || '/api/health',
    status,
    latencyMs: latency,
    headersCheck: 'OK',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`🛡️  Smart SLA Guardian running on http://localhost:${PORT}`);
});