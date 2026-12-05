'use strict';

/**
 * Cuenta del dominio con campos privados (#) y acceso controlado por getters.
 * toJSON() es lo unico que se envia al cliente: nunca incluye hash ni codigos.
 */
class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #verificado;
  #proveedor;

  constructor({ id, correo, nombre, passwordHash = null, verificado = false, proveedor = 'correo' }) {
    this.#id = Number(id);
    this.#correo = String(correo);
    this.#nombre = String(nombre);
    this.#passwordHash = passwordHash;
    this.#verificado = Boolean(verificado);
    this.#proveedor = String(proveedor);
  }

  get id() {
    return this.#id;
  }

  get correo() {
    return this.#correo;
  }

  get nombre() {
    return this.#nombre;
  }

  get verificado() {
    return this.#verificado;
  }

  get proveedor() {
    return this.#proveedor;
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificado: this.#verificado,
      proveedor: this.#proveedor
    };
  }
}

module.exports = { Cuenta };
