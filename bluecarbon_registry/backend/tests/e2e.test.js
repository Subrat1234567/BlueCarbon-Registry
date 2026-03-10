const request = require('supertest');
const app = require('../src/server');

describe('E2E smoke tests', () => {
  it('health endpoint', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body?.status).toBe('OK');
  });
});


