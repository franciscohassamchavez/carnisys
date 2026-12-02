class HttpError extends Error {
  constructor(status, mensaje) {
    super(mensaje); // Error guarda el mensaje en .message
    this.status = status; // le agregamos el código HTTP
  }
}

module.exports = HttpError;
