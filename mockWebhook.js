const https = require('https');

const endpoints = ['/api/v1/checkout', '/api/v1/auth/login', '/v2/user/profile', '/api/v1/payments'];
const statuses = [500, 503, 401, 403, 404, 502];
const tiers = ['Enterprise', 'Pro', 'Free'];

function generateMockPayload() {
  const statusCode = statuses[Math.floor(Math.random() * statuses.length)];
  const customerTier = tiers[Math.floor(Math.random() * tiers.length)];
  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];

  return {
    title: `Unhandled Exception: ${statusCode} at ${endpoint}`,
    statusCode,
    customerTier,
    endpoint,
    service: 'Payment Service Gateway'
  };
}

function sendWebhook() {
  const data = JSON.stringify(generateMockPayload());

  const req = https.request({
    hostname: 'smart-sla-guardian-api.onrender.com',
    path: '/api/webhooks/incident',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
  }, (res) => {
    console.log(`🚨 Webhook Sent to Render! Response Status: ${res.statusCode}`);
  });

  req.on('error', (err) => {
    console.error('⚠️ Error sending webhook to Render:', err.message);
  });

  req.write(data);
  req.end();
}

// Fire a simulated incident payload every 5 seconds to live server
console.log('⚡ Live Webhook Generator Started (Sending to Render)... Press Ctrl+C to stop.');
setInterval(sendWebhook, 5000);