const path = require('path');
const fs = require('fs');
const dns = require('dns');
const dotenv = require('dotenv');
const { Pool } = require('pg');

// Load backend .env first, then workspace root .env.local (created by `neon init`), then root .env
const envPaths = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../../../../.env.local'),
  path.resolve(__dirname, '../../../../.env'),
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

const fallbackResolver = new dns.promises.Resolver();
fallbackResolver.setServers(['8.8.8.8', '1.1.1.1']);

async function resolveHostname(hostname) {
  try {
    const res = await dns.promises.lookup(hostname, { family: 4 });
    return res.address;
  } catch (err) {
    if (err.code !== 'ENOTFOUND' && err.code !== 'EAI_AGAIN') {
      throw err;
    }
    const addresses = await fallbackResolver.resolve4(hostname);
    if (!addresses || addresses.length === 0) {
      throw err;
    }
    return addresses[0];
  }
}

function getDatabaseUrl({ unpooled = false } = {}) {
  if (unpooled && process.env.DATABASE_URL_UNPOOLED) {
    return process.env.DATABASE_URL_UNPOOLED;
  }
  return process.env.DATABASE_URL;
}

async function createPool({ unpooled = false } = {}) {
  const connectionString = getDatabaseUrl({ unpooled });
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set.');
  }

  const parsed = new URL(connectionString);
  const originalHost = parsed.hostname;
  const isLocal = originalHost === 'localhost' || originalHost === '127.0.0.1';

  let host = originalHost;
  if (!isLocal) {
    host = await resolveHostname(originalHost);
  }

  const p = new Pool({
    host,
    port: parsed.port ? Number(parsed.port) : 5432,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ''),
    ssl: isLocal ? false : { rejectUnauthorized: false, servername: originalHost },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000,
  });

  p.on('error', (err) => {
    console.error('[CALLFIX Backend] Unexpected PostgreSQL pool error:', err.message);
  });

  return p;
}

let sharedPoolPromise = null;

async function getPool() {
  if (!sharedPoolPromise) {
    sharedPoolPromise = createPool({ unpooled: false }).catch((err) => {
      sharedPoolPromise = null;
      throw err;
    });
  }
  return sharedPoolPromise;
}

async function query(text, params) {
  const p = await getPool();
  return p.query(text, params);
}

async function closePool() {
  if (sharedPoolPromise) {
    const p = await sharedPoolPromise;
    sharedPoolPromise = null;
    await p.end();
  }
}

module.exports = { query, getPool, closePool, createPool, getDatabaseUrl };
