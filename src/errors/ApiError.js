'use strict';

/** Error de negocio con codigo HTTP y lista de detalles. */
class ApiError extends Error {
  #estado;
  #detalles;

  constructor(estado, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'ApiError';
    this.#estado = estado;
    this.#detalles = Array.isArray(detalles) ? detalles : [detalles];
  }

  get estado() {
    return this.#estado;
  }

  get detalles() {
    return this.#detalles;
  }
}

module.exports = { ApiError };
