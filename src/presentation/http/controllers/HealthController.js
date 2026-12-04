import { HttpResponse } from '../HttpResponse.js';
import { Controller } from './Controller.js';

export class HealthController extends Controller {
  registerRoutes(router) {
    router.get('/api/health', () => HttpResponse.ok({ status: 'ok' }));
  }
}
