import { Router } from 'express';
import { createEarthquakeController } from '../controllers/earthquakeController.js';

export function createEarthquakeRouter(controller = createEarthquakeController()) {
  const router = Router();

  // Keep static routes before /:id so they are never treated as an earthquake ID
  router.get('/stats', controller.getStats);
  router.get('/sync-status', controller.getSyncStatus);
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);

  return router;
}

export default createEarthquakeRouter();
