// A custom error that carries a status number (404 = not found, 400 = bad request)
class HttpError extends Error {
  constructor(status, message) {
    super(message);       // keep the normal error message
    this.status = status; // remember the status number
  }
}
module.exports = HttpError; // share it