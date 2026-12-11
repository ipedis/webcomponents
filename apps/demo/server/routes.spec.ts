/**
 * @jest-environment node
 */
import express from 'express';
import { healthcheck } from './routes';
import { request } from './test-server';

describe('healthcheck', () => {
  function app(): express.Express {
    const server = express();
    server.use(healthcheck());
    server.use((_req, res) => {
      res.status(204).end();
    });
    return server;
  }

  it('answers the liveness probe', async () => {
    const response = await request(app(), '/_infra/healthcheck');
    expect(response.status).toBe(200);
    expect(await response.text()).toBe('ok');
  });

  it('lets the other routes through', async () => {
    const response = await request(app(), '/webcomponents/fr');
    expect(response.status).toBe(204);
  });
});
