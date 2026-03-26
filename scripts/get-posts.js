'use strict';

const { loadEnv, log, getConfig, parseArg, apiRequest, run } = require('./_common');

loadEnv();

run(async () => {
  const { pageId } = getConfig();
  const limitArg = parseArg('limit');
  const limit = limitArg ? parseInt(limitArg, 10) : 10;

  if (isNaN(limit) || limit < 1) {
    throw Object.assign(new Error('--limit must be a positive integer'), { code: 'INVALID_ARGUMENT' });
  }

  log(`Fetching ${limit} recent posts from page ${pageId}...`);

  const result = await apiRequest('GET', `${pageId}/posts`, {
    fields: 'id,message,created_time,permalink_url,shares,likes.summary(true),comments.summary(true)',
    limit: String(limit)
  });

  const posts = (result.data || []).map((post) => ({
    id: post.id,
    message: post.message ? post.message.slice(0, 100) : '',
    created: post.created_time,
    url: post.permalink_url || null,
    likes: post.likes && post.likes.summary ? post.likes.summary.total_count : 0,
    comments: post.comments && post.comments.summary ? post.comments.summary.total_count : 0,
    shares: post.shares ? post.shares.count : 0
  }));

  return { posts };
});
