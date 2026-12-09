'use strict';

const newman = require('newman');
const { mkdirSync } = require('node:fs');
const { createServer } = require('../server');

const server = createServer();
mkdirSync('reports', { recursive: true });
server.listen(0, '127.0.0.1', () => {
  newman.run({
    collection: require('../Student-API-Tests.json'),
    envVar: [{ key: 'baseUrl', value: `http://127.0.0.1:${server.address().port}` }],
    reporters: ['cli', 'json'],
    reporter: { json: { export: 'reports/newman-report.json' } },
  }, (error, summary) => {
    server.close();
    if (error) console.error(error.message);
    process.exitCode = error || summary.run.failures.length ? 1 : 0;
  });
});
