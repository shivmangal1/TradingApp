const { KiteConnect } = require('kiteconnect');
require('dotenv').config();

if (!process.env.KITE_API_KEY || !process.env.KITE_API_SECRET) {
  console.warn('WARNING: KITE_API_KEY or KITE_API_SECRET not set in .env');
}

const kite = new KiteConnect({
  api_key: process.env.KITE_API_KEY || ''
});

const redirectUri = process.env.KITE_REDIRECT_URI || 'http://localhost:3001/callback';

function getLoginUrl() {
  return kite.getLoginURL({
    redirect_uri: redirectUri
  });
}

async function authenticate(requestToken) {
  if (!requestToken) {
    throw new Error('request_token is required');
  }

  const session = await kite.generateSession(requestToken, process.env.KITE_API_SECRET || '');
  if (!session.access_token) {
    throw new Error('Unable to get access token from Kite session response');
  }

  kite.setAccessToken(session.access_token);
  return session;
}

module.exports = {
  kite,
  getLoginUrl,
  authenticate
};