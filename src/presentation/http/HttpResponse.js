export class HttpResponse {
  constructor(status, body = undefined, headers = {}) {
    this.status = status;
    this.body = body;
    this.headers = headers;
  }

  static ok(body) {
    return new HttpResponse(200, body);
  }

  static created(body, location) {
    return new HttpResponse(201, body, { Location: location });
  }

  static noContent() {
    return new HttpResponse(204);
  }
}
