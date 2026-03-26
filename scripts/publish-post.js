'use strict';

const { loadEnv, log, getConfig, parseArg, apiRequest, run } = require('./_common');

loadEnv();

run(async () => {
  const { pageId } = getConfig();
  const message = parseArg('message');
  const link = parseArg('link');

  if (!message) {
    throw Object.assign(new Error('--message is required'), { code: 'MISSING_ARGUMENT' });
  }

  log(`Publishing text post to page ${pageId}...`);

  const body = { message };
  if (link) {
    body.link = link;
  }

  const result = await apiRequest('POST', `${pageId}/feed`, {}, body);

  return {
    success: true,
    post_id: result.id,
    message: 'Post published successfully'
  };
});
