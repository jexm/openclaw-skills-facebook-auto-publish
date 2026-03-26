'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const querystring = require('querystring');

/**
 * Load environment variables from a .env file.
 * Supports --env <path> flag or defaults to the skill root directory.
 * @param {string} [customPath] - Optional explicit path to a .env file.
 */
function loadEnv(customPath) {
  const envPath = customPath || parseArg('env') || path.join(__dirname, '..', '.env');
  try {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim();
      if (key && !(key in process.env)) {
        process.env[key] = value;
      }
    }
  } catch (err) {
    // .env file is optional; silently ignore if not found
  }
}

/**
 * Write a diagnostic message to stderr with the [fb-skill] prefix.
 * @param {string} msg
 */
function log(msg) {
  process.stderr.write(`[fb-skill] ${msg}\n`);
}

/**
 * Read required config from environment variables.
 * Exits with a JSON error message to stdout if required vars are missing.
 * @returns {{ pageId: string, token: string, version: string, baseUrl: string }}
 */
function getConfig() {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const version = process.env.FACEBOOK_API_VERSION || 'v25.0';

  const missing = [];
  if (!pageId) missing.push('FACEBOOK_PAGE_ID');
  if (!token) missing.push('FACEBOOK_PAGE_ACCESS_TOKEN');

  if (missing.length > 0) {
    process.stdout.write(JSON.stringify({
      error: `Missing required environment variables: ${missing.join(', ')}. Create a .env file based on .env.example.`,
      code: 'MISSING_CONFIG'
    }) + '\n');
    process.exit(1);
  }

  const baseUrl = `https://graph.facebook.com/${version}`;
  return { pageId, token, version, baseUrl };
}

/**
 * Extract the value of a named argument from process.argv.
 * For example: --message "Hello" → parseArg('message') === 'Hello'
 * @param {string} name
 * @returns {string|null}
 */
function parseArg(name) {
  const args = process.argv;
  const flag = `--${name}`;
  for (let i = 0; i < args.length - 1; i++) {
    if (args[i] === flag) {
      return args[i + 1];
    }
  }
  return null;
}

/**
 * Check whether a named flag exists in process.argv.
 * @param {string} name
 * @returns {boolean}
 */
function parseFlag(name) {
  return process.argv.includes(`--${name}`);
}

/**
 * Make an HTTPS request to the Facebook Graph API.
 * @param {string} method - HTTP method (GET, POST)
 * @param {string} endpoint - API endpoint path (e.g. "me/accounts")
 * @param {Object} [params] - Query parameters (access_token is auto-appended)
 * @param {Object} [body] - Request body for POST requests
 * @returns {Promise<Object>} Parsed JSON response
 */
function apiRequest(method, endpoint, params, body) {
  return new Promise((resolve, reject) => {
    const { token, baseUrl } = getConfig();

    const queryParams = Object.assign({}, params, { access_token: token });
    const queryStr = querystring.stringify(queryParams);

    const urlStr = `${baseUrl}/${endpoint}`;
    const url = new URL(urlStr);

    let postData = '';
    let requestPath;

    if (method.toUpperCase() === 'GET') {
      url.search = '?' + queryStr;
      requestPath = url.pathname + url.search;
    } else {
      requestPath = url.pathname;
      const bodyParams = Object.assign({}, body, { access_token: token });
      postData = querystring.stringify(bodyParams);
    }

    const options = {
      hostname: 'graph.facebook.com',
      path: requestPath,
      method: method.toUpperCase(),
      headers: {}
    };

    if (method.toUpperCase() === 'POST') {
      options.headers['Content-Type'] = 'application/x-www-form-urlencoded';
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    log(`${method.toUpperCase()} https://graph.facebook.com${requestPath.replace(/access_token=[^&]+/, 'access_token=***')}`);

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        let parsed;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          return reject(new Error(`Invalid JSON response: ${data}`));
        }
        if (parsed.error) {
          const err = new Error(parsed.error.message);
          err.code = parsed.error.code;
          err.type = parsed.error.type;
          err.fbError = parsed.error;
          return reject(err);
        }
        resolve(parsed);
      });
    });

    req.on('error', (err) => {
      reject(new Error(`Network error: ${err.message}`));
    });

    if (method.toUpperCase() === 'POST' && postData) {
      req.write(postData);
    }

    req.end();
  });
}

/**
 * Wrap an async main function with standard error handling.
 * On success: writes JSON result to stdout and exits with code 0.
 * On failure: writes { error, code } JSON to stdout and exits with code 1.
 * @param {Function} fn - Async function returning the result object
 */
function run(fn) {
  fn().then((result) => {
    process.stdout.write(JSON.stringify(result) + '\n');
    process.exit(0);
  }).catch((err) => {
    const output = {
      error: err.message || String(err),
      code: err.code || 'UNKNOWN_ERROR'
    };
    if (err.fbError) {
      output.facebook_error = err.fbError;
    }
    process.stdout.write(JSON.stringify(output) + '\n');
    process.exit(1);
  });
}

module.exports = { loadEnv, log, getConfig, parseArg, parseFlag, apiRequest, run };
