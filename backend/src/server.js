const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config/env');
const { checkConnection, closeDriver } = require('./db/neo4j');
const errorHandler = require('./middleware/errorHandler');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const jobRoutes = require('./routes/jobRoutes');
const skillRoutes = require('./routes/skillRoutes');
const companyRoutes = require('./routes/companyRoutes');
const hrRoutes = require('./routes/hrRoutes');

const app = express();

// Standard middleware
app.use(cors());
app.use(express.json());
// HTTP request logger disabled:
// app.use(morgan(config.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Health check endpoint verifying CognoDB status
app.get('/api/health', async (req, res) => {
  try {
    const dbConnected = await checkConnection();
    if (dbConnected) {
      return res.json({
        status: 'ok',
        database: 'connected'
      });
    } else {
      return res.status(503).json({
        status: 'error',
        database: 'disconnected'
      });
    }
  } catch (err) {
    console.error('Health check exception:', err);
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      error: err.message
    });
  }
});

// Resource Routing API endpoints
app.use('/api/auth', authRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/hr', hrRoutes);

// General Fallback for 404
app.use((req, res, next) => {
  res.status(404).json({
    error: 'NotFound',
    message: `API endpoint ${req.method} ${req.url} does not exist.`
  });
});

// Centralized error handling middleware
app.use(errorHandler);

const PORT = config.PORT;

// Startup connection verification
async function startServer() {
  console.log('Testing connection to CognoDB/Neo4j...');
  const connected = await checkConnection();
  if (connected) {
    console.log('Successfully connected to CognoDB.');
  } else {
    console.error('CRITICAL: Failed to connect to CognoDB on server start.');
    console.error('Ensure env variables are configured correctly and the database is active.');
  }

  const server = app.listen(PORT, () => {
    console.log(`Express API Server listening on port ${PORT} in ${config.NODE_ENV} mode.`);
  });

  // Graceful shutdown listeners
  const shutdown = async () => {
    console.log('\nReceived shutdown signal. Gracefully stopping server...');
    server.close(async () => {
      console.log('Express HTTP server closed.');
      await closeDriver();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(err => {
  console.error('Unhandled server startup exception:', err);
  process.exit(1);
});

module.exports = app; // exported for testing purposes
