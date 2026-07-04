const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Simple in-memory log (swap for a DB/file in production)
const visitorLog = [];

// Helper to get the real client IP (handles reverse proxies like Nginx/Heroku)
function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress;
}

// Logs every page load automatically (IP only)
app.get('/log-visit', (req, res) => {
  const entry = {
    ip: getClientIp(req),
    userAgent: req.headers['user-agent'],
    timestamp: new Date().toISOString()
  };
  visitorLog.push(entry);
  console.log('Visit logged:', entry);
  res.json({ status: 'ok' });
});

// Receives GPS coords only if the user approved the browser prompt
app.post('/log-location', (req, res) => {
  const { latitude, longitude, accuracy } = req.body;
  const entry = {
    ip: getClientIp(req),
    latitude,
    longitude,
    accuracy,
    timestamp: new Date().toISOString()
  };
  visitorLog.push(entry);
  console.log('Location logged:', entry);
  res.json({ status: 'ok' });
});

// Simple endpoint to view the log (remove/protect this in production!)
app.get('/view-log', (req, res) => {
  res.json(visitorLog);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
