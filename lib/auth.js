const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '../data/access.log');

const API_KEYS = {
  [process.env.PM_API_KEY]: 'PM',
  [process.env.DEV_API_KEY]: 'DEV'
};

function authenticate(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey || !API_KEYS[apiKey]) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }
  
  req.user = {
    role: API_KEYS[apiKey],
    apiKey: apiKey
  };
  
  logRequest(req);
  next();
}

function logRequest(req) {
  const logEntry = {
    when: new Date().toISOString(),
    ip: req.ip || req.connection.remoteAddress,
    route: `${req.method} ${req.path}`,
    actor: req.user?.role || 'unknown'
  };
  
  const logLine = JSON.stringify(logEntry) + '\n';
  
  fs.appendFile(LOG_FILE, logLine, (err) => {
    if (err) console.error('Failed to write access log:', err);
  });
}

module.exports = { authenticate };