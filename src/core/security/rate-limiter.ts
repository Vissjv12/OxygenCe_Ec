interface VentanaRateLimit {
  intentos: number;
  reiniciaEn: number;
}

/**
 * Limitador de peticiones por ventana deslizante en memoria (MITRE T1110 / T1499).
 * Complementa el bloqueo persistente en PostgreSQL (usuarios_admin.bloqueado_hasta).
 */
export class LimitadorPeticiones {
  private readonly almacenamiento = new Map<string, VentanaRateLimit>();
  private readonly maxIntentos: number;
  private readonly ventanaMs: number;

  constructor(maxIntentos: number, ventanaMs: number) {
    this.maxIntentos = maxIntentos;
    this.ventanaMs = ventanaMs;
  }

  verificarYConsumir(clave: string): { permitido: boolean; reintentarEnSegundos: number } {
    const ahora = Date.now();
    this.limpiarExpirados(ahora);

    const actual = this.almacenamiento.get(clave);
    if (!actual || actual.reiniciaEn <= ahora) {
      this.almacenamiento.set(clave, {
        intentos: 1,
        reiniciaEn: ahora + this.ventanaMs,
      });
      return { permitido: true, reintentarEnSegundos: 0 };
    }

    if (actual.intentos >= this.maxIntentos) {
      const segundos = Math.max(1, Math.ceil((actual.reiniciaEn - ahora) / 1000));
      return { permitido: false, reintentarEnSegundos: segundos };
    }

    actual.intentos += 1;
    return { permitido: true, reintentarEnSegundos: 0 };
  }

  reiniciar(clave: string): void {
    this.almacenamiento.delete(clave);
  }

  private limpiarExpirados(ahora: number): void {
    if (this.almacenamiento.size < 200) return;
    for (const [k, v] of this.almacenamiento.entries()) {
      if (v.reiniciaEn <= ahora) {
        this.almacenamiento.delete(k);
      }
    }
  }
}

// Máximo 10 intentos de login cada 15 minutos por IP
export const limitadorLogin = new LimitadorPeticiones(10, 15 * 60 * 1000);
