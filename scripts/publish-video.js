'use strict';

const { loadEnv, log, getConfig, parseArg, apiRequest, run } = require('./_common');

loadEnv();

run(async () => {
  const { pageId } = getConfig();
  const url = parseArg('url');
  const title = parseArg('title');
  const description = parseArg('description');

  if (!url) {
    throw Object.assign(new Error('--url is required'), { code: 'MISSING_ARGUMENT' });
  }

  log(`Publishing video to page ${pageId}...`);

  const body = { file_url: url };
  if (title) body.title = title;
  if (description) body.description = description;

  const result = await apiRequest('POST', `${pageId}/videos`, {}, body);

  return {
    success: true,
    video_id: result.id,
    message: 'Video published successfully'
  };
});
