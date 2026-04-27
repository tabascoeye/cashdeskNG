const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Import routes
const usersRoutes = require('./routes/users');
const productsRoutes = require('./routes/products');
const transactionsRoutes = require('./routes/transactions');
const settingsRoutes = require('./routes/settings');

// Initialize database if it doesn't exist
const dbPath = path.join(__dirname, 'db/data/cashdeskng.db');
if (!fs.existsSync(dbPath)) {
  console.log('Database not found, initializing...');
  // Use the database initialization script
  const { execSync } = require('child_process');
  try {
    console.log('Running database initialization script...');
    execSync('node ' + path.join(__dirname, 'scripts/init-db.js'), {
      stdio: 'inherit'
    });
  } catch (error) {
    console.error('Error initializing database:', error.message);
  }
}

const app = express();
const PORT = process.env.PORT || 5001;
const HTTP_PORT = process.env.HTTP_PORT || 80;
const HTTPS_ENABLED = process.env.HTTPS_ENABLED === 'true';
const DOMAIN = process.env.DOMAIN || 'localhost';
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
  : true;

// Middleware
app.use(cors({
  origin: corsOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// API routes
app.use('/api/users', usersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/settings', settingsRoutes);

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../build', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Setup server based on environment
if (HTTPS_ENABLED) {
  try {
    // SSL certificate paths
    const sslCertPath = process.env.SSL_CERT_PATH || `/etc/letsencrypt/live/${DOMAIN}/fullchain.pem`;
    const sslKeyPath = process.env.SSL_KEY_PATH || `/etc/letsencrypt/live/${DOMAIN}/privkey.pem`;
    
    // Check if SSL certificates exist
    if (!fs.existsSync(sslCertPath) || !fs.existsSync(sslKeyPath)) {
      console.error('SSL certificates not found. Please run the setup-https.js script first.');
      process.exit(1);
    }
    
    // HTTPS options
    const httpsOptions = {
      cert: fs.readFileSync(sslCertPath),
      key: fs.readFileSync(sslKeyPath)
    };
    
    // Create HTTPS server
    const httpsServer = https.createServer(httpsOptions, app);
    httpsServer.listen(PORT, () => {
      console.log(`HTTPS server running on port ${PORT}`);
    });
    
    // Create HTTP server for redirecting to HTTPS
    const httpApp = express();
    httpApp.use((req, res) => {
      res.redirect(`https://${req.headers.host.split(':')[0]}${req.url}`);
    });
    
    const httpServer = http.createServer(httpApp);
    httpServer.listen(HTTP_PORT, () => {
      console.log(`HTTP server running on port ${HTTP_PORT} (redirecting to HTTPS)`);
    });
    
  } catch (error) {
    console.error('Error starting HTTPS server:', error.message);
    console.log('Falling back to HTTP...');
    app.listen(PORT, () => {
      console.log(`HTTP server running on port ${PORT}`);
    });
  }
} else {
  // Standard HTTP server
  app.listen(PORT, () => {
    console.log(`HTTP server running on port ${PORT}`);
  });
}
