const { checkConnection } = require('../db/neo4j');

async function errorHandler(err, req, res, next) {
  // Log the complete error trace for the server operator
  console.error(`[Error Handler] ${req.method} ${req.url} - Error:`, err);

  // Check if error is related to Neo4j driver connection issues
  const isConnectionError = 
    err.code === 'ServiceUnavailable' || 
    err.code === 'SessionExpired' ||
    err.message.includes('Database driver is not initialized') ||
    err.message.includes('Could not perform discovery') ||
    err.message.includes('Failed to establish connection');

  if (isConnectionError) {
    return res.status(503).json({
      error: 'Database temporarily unavailable',
      message: 'Unable to connect to the database. Please try again.'
    });
  }

  // Double check actual connection status if it's an database-like query failure
  if (err.message.includes('Neo4j') || err.message.includes('driver')) {
    const isOnline = await checkConnection();
    if (!isOnline) {
      return res.status(503).json({
        error: 'Database temporarily unavailable',
        message: 'Unable to connect to the database. Please try again.'
      });
    }
  }

  // Standard server fallback error
  res.status(err.status || 500).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected error occurred on the server.'
  });
}

module.exports = errorHandler;
