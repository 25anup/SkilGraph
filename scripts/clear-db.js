const neo4j = require('neo4j-driver');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Attempt to load .env from workspace root first, then backend directory
const rootEnvPath = path.join(__dirname, '../.env');
const backendEnvPath = path.join(__dirname, '../backend/.env');

if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
  console.log('Loaded environment variables from root .env');
} else if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
  console.log('Loaded environment variables from backend .env');
} else {
  dotenv.config();
  console.log('Loaded default system environment.');
}

const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD } = process.env;

if (!COGNODB_URI || !COGNODB_USERNAME || !COGNODB_PASSWORD) {
  console.error('Error: Missing CognoDB credentials in environment variables.');
  console.error('Ensure COGNODB_URI, COGNODB_USERNAME, and COGNODB_PASSWORD are set.');
  process.exit(1);
}

console.log('Connecting to CognoDB at:', COGNODB_URI);

const driver = neo4j.driver(
  COGNODB_URI,
  neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD)
);

async function clearDatabase() {
  const session = driver.session();
  try {
    console.log('Querying existing node count before deletion...');
    const countRes = await session.run('MATCH (n) RETURN count(n) AS total');
    const totalBefore = countRes.records[0].get('total').toNumber();
    console.log(`Found ${totalBefore} total nodes in CognoDB.`);

    console.log('Deleting all nodes and relationships (MATCH (n) DETACH DELETE n)...');
    await session.run('MATCH (n) DETACH DELETE n');

    console.log('Verifying database is empty...');
    const verifyRes = await session.run('MATCH (n) RETURN count(n) AS remaining');
    const remaining = verifyRes.records[0].get('remaining').toNumber();

    if (remaining === 0) {
      console.log(`\n✓ SUCCESS: All ${totalBefore} nodes and relationships have been deleted.`);
      console.log('The CognoDB database is now completely clean and ready for real dynamic users!');
    } else {
      console.warn(`Warning: ${remaining} nodes remain in the database.`);
    }
  } catch (error) {
    console.error('Failed to clear database:', error);
  } finally {
    await session.close();
    await driver.close();
    console.log('CognoDB connection closed.');
  }
}

clearDatabase();
