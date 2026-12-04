import { NotImplementedError } from '../../../shared/errors.js';

export class Controller {
  constructor() {
    if (new.target === Controller) {
      throw new TypeError('Controller é abstrata e não pode ser instanciada.');
    }
  }

  registerRoutes(_router) {
    throw new NotImplementedError(`${this.constructor.name}.registerRoutes`);
  }
}
