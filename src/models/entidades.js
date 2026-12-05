'use strict';

/** Persona registrada. La edad la calcula el servidor, nunca el cliente. */
class Usuario {
  #id;
  #nombre;
  #fechaNacimiento;
  #ciudad;
  #estado;
  #edad;

  constructor({ id, nombre, fechaNacimiento, ciudad, estado = 1, edad = 0 }) {
    this.#id = Number(id);
    this.#nombre = String(nombre);
    this.#fechaNacimiento = String(fechaNacimiento);
    this.#ciudad = String(ciudad);
    this.#estado = Number(estado);
    this.#edad = Number(edad);
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  get edad() {
    return this.#edad;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.#edad,
      ciudad: this.#ciudad,
      estado: this.#estado
    };
  }
}

class Telefono {
  #id;
  #numero;
  #tipo;
  #activo;
  #usuarioId;

  constructor({ id, numero, tipo, activo = true, usuarioId }) {
    this.#id = Number(id);
    this.#numero = String(numero);
    this.#tipo = String(tipo);
    this.#activo = Boolean(activo);
    this.#usuarioId = Number(usuarioId);
  }

  get id() {
    return this.#id;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  toJSON() {
    return {
      id: this.#id,
      numero: this.#numero,
      tipo: this.#tipo,
      activo: this.#activo,
      usuarioId: this.#usuarioId
    };
  }
}

class RedSocial {
  #id;
  #nombre;

  constructor({ id, nombre }) {
    this.#id = Number(id);
    this.#nombre = String(nombre);
  }

  get id() {
    return this.#id;
  }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre };
  }
}

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #redSocial;

  constructor({ redSocialId, usuarioId, urlPerfil, redSocial = null }) {
    this.#redSocialId = Number(redSocialId);
    this.#usuarioId = Number(usuarioId);
    this.#urlPerfil = String(urlPerfil);
    this.#redSocial = redSocial;
  }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      redSocial: this.#redSocial,
      urlPerfil: this.#urlPerfil
    };
  }
}

module.exports = { Usuario, Telefono, RedSocial, PerfilSocial };
