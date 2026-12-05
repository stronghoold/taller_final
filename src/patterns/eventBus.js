'use strict';

/**
 * Patron Observer: un evento del dominio ("cuenta:registrada") dispara a sus
 * suscriptores. Se usa en el flujo real de registro para enviar el correo de
 * verificacion sin acoplar el servicio de cuentas al de correo.
 */
class EventBus {
  #suscriptores = new Map();

  suscribir(evento, manejador) {
    if (!this.#suscriptores.has(evento)) this.#suscriptores.set(evento, []);
    this.#suscriptores.get(evento).push(manejador);
    return () => this.desSuscribir(evento, manejador);
  }

  desSuscribir(evento, manejador) {
    const lista = this.#suscriptores.get(evento) || [];
    this.#suscriptores.set(evento, lista.filter((item) => item !== manejador));
  }

  /** Ejecuta los suscriptores; un fallo aislado no rompe la peticion. */
  async publicar(evento, datos) {
    const resultados = [];
    for (const manejador of this.#suscriptores.get(evento) || []) {
      try {
        resultados.push(await manejador(datos));
      } catch (error) {
        console.error(`[eventos] Fallo un suscriptor de "${evento}":`, error.message);
        resultados.push({ enviado: false, motivo: error.message });
      }
    }
    return resultados;
  }
}

module.exports = new EventBus();
