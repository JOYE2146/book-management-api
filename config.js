import { config } from 'dotenv';

// Load environment variables from .env file (if it exists)
config();

/**
 * Parse and validate the PORT from environment variable
 * Demonstrates use of process.env and proper configuration handling
 */
function getPort() {
  const envPort = process.env.PORT;
  
  if (!envPort) {
    return 3000; // Default port when PORT is not set
  }
  
  const port = Number(envPort);
  
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.warn(`Invalid PORT "${envPort}" in environment. Using default 3000.`);
    return 3000;
  }
  
  return port;
}

export const PORT = getPort();
