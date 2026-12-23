import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scrypt = promisify(scryptCallback);

const LONGITUD_CLAVE = 64;

/**
 * Hash resistente a fuerza bruta (scrypt + salt aleatoria de 16 bytes)
 * usando Node crypto nativo sin binarios C++ externos (MITRE T1110).
 */
export async function hashearContrasena(contrasenaPlana: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivada = (await scrypt(contrasenaPlana, salt, LONGITUD_CLAVE)) as Buffer;
  return `scrypt$${salt}$${derivada.toString("hex")}`;
}

export async function verificarContrasena(
  contrasenaPlana: string,
  hashAlmacenado: string
): Promise<boolean> {
  const partes = hashAlmacenado.split("$");
  if (partes.length !== 3 || partes[0] !== "scrypt") {
    return false;
  }

  const [, salt, hashHex] = partes;
  if (!salt || !hashHex) return false;

  const derivada = (await scrypt(contrasenaPlana, salt, LONGITUD_CLAVE)) as Buffer;
  const original = Buffer.from(hashHex, "hex");
  if (derivada.length !== original.length) return false;

  return timingSafeEqual(derivada, original);
}
