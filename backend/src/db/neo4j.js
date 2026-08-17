const neo4j = require('neo4j-driver');
const config = require('../config/env');

let driver = null;

function initDriver() {
  if (driver) return driver;

  const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD } = config;

  if (!COGNODB_URI || !COGNODB_PASSWORD) {
    console.warn('WARNING: CognoDB connection details are missing. Database queries will fail.');
    return null;
  }

  try {
    // Initialize the official Neo4j Bolt driver
    driver = neo4j.driver(
      COGNODB_URI,
      neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD),
      {
        maxConnectionPoolSize: 10,
        connectionTimeout: 5000 // 5 seconds timeout
      }
    );
    console.log('Neo4j/CognoDB driver initialized.');
    return driver;
  } catch (error) {
    console.error('Failed to initialize Neo4j/CognoDB driver:', error.message);
    driver = null;
    return null;
  }
}

/**
 * Verifies if the database is reachable.
 * Returns a boolean representing connection status.
 */
async function checkConnection() {
  const activeDriver = initDriver();
  if (!activeDriver) return false;

  const session = activeDriver.session({ defaultAccessMode: neo4j.session.READ });
  try {
    // Run a lightweight Cypher statement to test connectivity
    await session.run('RETURN 1 AS test');
    return true;
  } catch (error) {
    console.error('Database connection test failed:', error.message);
    return false;
  } finally {
    await session.close();
  }
}

/**
 * Get an active session to query the database.
 * Mode can be read or write (uses neo4j default session modes).
 */
function getSession(mode = 'WRITE') {
  const activeDriver = initDriver();
  if (!activeDriver) {
    throw new Error('Database driver is not initialized. Check configuration.');
  }
  return activeDriver.session({
    defaultAccessMode: mode === 'READ' ? neo4j.session.READ : neo4j.session.WRITE
  });
}

/**
 * Gracefully close the database driver connection pool on shutdown.
 */
async function closeDriver() {
  if (driver) {
    console.log('Closing CognoDB driver connection pool...');
    await driver.close();
    driver = null;
    console.log('CognoDB driver pool closed.');
  }
}

module.exports = {
  initDriver,
  checkConnection,
  getSession,
  closeDriver,
  neo4j
};
