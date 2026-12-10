import { Router } from 'express';

/** Liveness probe used by the Kubernetes deployment. */
export function healthcheck(): Router {
  const router = Router();
  router.get('/_infra/healthcheck', (_req, res) => {
    res.status(200).send('ok');
  });
  return router;
}
