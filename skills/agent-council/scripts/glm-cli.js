#!/usr/bin/env node

const https = require('https');

const API_KEY = process.env.ZAI_API_KEY;
const BASE_URL = 'api.z.ai';
const PATH = '/api/coding/paas/v4/chat/completions';
const MODEL = process.env.GLM_MODEL || 'GLM-5.2';

if (!API_KEY) {
  process.stderr.write('Error: ZAI_API_KEY environment variable is not set.\n');
  process.exit(1);
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  const body = JSON.stringify({
    model: MODEL,
    messages: [{ role: 'user', content: input }],
    stream: false,
  });

  const req = https.request({
    hostname: BASE_URL,
    port: 443,
    path: PATH,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
  }, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      if (res.statusCode !== 200) {
        process.stderr.write(`API error ${res.statusCode}: ${data}\n`);
        process.exit(1);
      }
      try {
        const json = JSON.parse(data);
        const text = json.choices?.[0]?.message?.content || '';
        process.stdout.write(text);
      } catch (e) {
        process.stderr.write(`Parse error: ${e.message}\n`);
        process.exit(1);
      }
    });
  });

  req.on('error', (e) => {
    process.stderr.write(`Request error: ${e.message}\n`);
    process.exit(1);
  });

  req.write(body);
  req.end();
});
