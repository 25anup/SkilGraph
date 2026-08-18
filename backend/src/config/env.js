const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Attempt to load .env from the backend root, or workspace root
const backendEnvPath = path.join(__dirname, '../../.env');
const rootEnvPath = path.join(__dirname, '../../../.env');

if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else {
  dotenv.config();
}

module.exports = {
  COGNODB_URI: process.env.COGNODB_URI,
  COGNODB_USERNAME: process.env.COGNODB_USERNAME || 'cognodb',
  COGNODB_PASSWORD: process.env.COGNODB_PASSWORD,
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'skillgraph_super_secret_jwt_key_2026'
};
