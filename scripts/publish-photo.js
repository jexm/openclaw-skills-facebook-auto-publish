'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { loadEnv, log, getConfig, parseArg, apiRequest, run } = require('./_common');

loadEnv();

/**
 * Upload a local image file to the Facebook Graph API using multipart/form-data.
 * @param {string} pageId
 * @param {string} token
 * @param {string} version
 * @param {string} filePath
 * @param {string} caption
 * @returns {Promise<Object>}
 */
function uploadLocalPhoto(pageId, token, version, filePath, caption) {
  return new Promise((resolve, reject) => {
    const absolutePath = path.resolve(filePath);
    if (!fs.existsSync(absolutePath)) {
      return reject(Object.assign(new Error(`File not found: ${absolutePath}`), { code: 'FILE_NOT_FOUND' }));
    }

    const fileBuffer = fs.readFileSync(absolutePath);
    const boundary = `----FormBoundary${Date.now()}`;
    const filename = path.basename(absolutePath);

    const parts = [];

    // access_token field
    parts.push(
      `--${boundary}\r\nContent-Disposition: form-data; name="access_token"\r\n\r\n${token}`
    );

    // caption field
    if (caption) {
      parts.push(
        `--${boundary}\r\nContent-Disposition: form-data; name="caption"\r\n\r\n${caption}`
      );
    }

    const partsBefore = Buffer.from(parts.join('\r\n') + '\r\n', 'utf8');
    const fileHeader = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="source"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`,
      'utf8'
    );
    const partsAfter = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');

    const body = Buffer.concat([partsBefore, fileHeader, fileBuffer, partsAfter]);

    const options = {
      hostname: 'graph.facebook.com',
      path: `/${version}/${pageId}/photos`,
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length
      }
    };

    log(`Uploading local photo: ${filename}`);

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
          err.fbError = parsed.error;
          return reject(err);
        }
        resolve(parsed);
      });
    });

    req.on('error', (err) => reject(new Error(`Network error: ${err.message}`)));
    req.write(body);
    req.end();
  });
}

run(async () => {
  const { pageId, token, version } = getConfig();
  const url = parseArg('url');
  const file = parseArg('file');
  const caption = parseArg('caption');

  if (!url && !file) {
    throw Object.assign(new Error('Either --url or --file is required'), { code: 'MISSING_ARGUMENT' });
  }

  let result;

  if (file) {
    log(`Publishing local photo to page ${pageId}...`);
    result = await uploadLocalPhoto(pageId, token, version, file, caption || '');
  } else {
    log(`Publishing photo from URL to page ${pageId}...`);
    const body = { url };
    if (caption) body.caption = caption;
    result = await apiRequest('POST', `${pageId}/photos`, {}, body);
  }

  return {
    success: true,
    photo_id: result.id,
    post_id: result.post_id || null,
    message: 'Photo published successfully'
  };
});
