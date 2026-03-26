'use strict';

const { loadEnv, log, getConfig, parseArg, apiRequest, run } = require('./_common');

loadEnv();

const TEN_MINUTES_MS = 10 * 60 * 1000;
// Approximate 6 months as 183 days (≈6 * 30.5 days); the Facebook API enforces
// its own server-side limit so this is a best-effort client-side guard.
const SIX_MONTHS_MS = 183 * 24 * 60 * 60 * 1000;

run(async () => {
  const { pageId } = getConfig();
  const message = parseArg('message');
  const time = parseArg('time');

  if (!message) {
    throw Object.assign(new Error('--message is required'), { code: 'MISSING_ARGUMENT' });
  }
  if (!time) {
    throw Object.assign(new Error('--time is required (ISO 8601 format)'), { code: 'MISSING_ARGUMENT' });
  }

  const scheduledDate = new Date(time);
  if (isNaN(scheduledDate.getTime())) {
    throw Object.assign(
      new Error(`Invalid --time value: "${time}". Must be a valid ISO 8601 datetime string.`),
      { code: 'INVALID_ARGUMENT' }
    );
  }

  const now = Date.now();
  const diff = scheduledDate.getTime() - now;

  if (diff < TEN_MINUTES_MS) {
    throw Object.assign(
      new Error('Scheduled time must be at least 10 minutes in the future.'),
      { code: 'INVALID_ARGUMENT' }
    );
  }

  if (diff > SIX_MONTHS_MS) {
    throw Object.assign(
      new Error('Scheduled time must be no more than 6 months in the future.'),
      { code: 'INVALID_ARGUMENT' }
    );
  }

  const scheduledUnix = Math.floor(scheduledDate.getTime() / 1000);

  log(`Scheduling post for page ${pageId} at ${scheduledDate.toISOString()}...`);

  const result = await apiRequest('POST', `${pageId}/feed`, {}, {
    message,
    published: 'false',
    scheduled_publish_time: String(scheduledUnix)
  });

  return {
    success: true,
    post_id: result.id,
    scheduled_for: scheduledDate.toISOString(),
    message: 'Post scheduled successfully'
  };
});
