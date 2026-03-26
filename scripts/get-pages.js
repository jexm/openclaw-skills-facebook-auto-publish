'use strict';

const { loadEnv, log, apiRequest, run } = require('./_common');

loadEnv();

run(async () => {
  log('Fetching managed Facebook Pages...');

  const result = await apiRequest('GET', 'me/accounts', {
    fields: 'id,name,category,fan_count,access_token'
  });

  const pages = (result.data || []).map((page) => ({
    id: page.id,
    name: page.name,
    category: page.category,
    fans: page.fan_count || 0
  }));

  return { pages };
});
