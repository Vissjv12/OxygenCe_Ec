import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";

const LONGITUD_CLAVE = 64;
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

const CONTRASENAS_COMUNES_BLOQUEADAS = new Set([
  "password1234",
  "admin1234567",
  "123456789012",
  "qwertyuiop12",
  "oxygenceuticals",
  "oxygenceuticals123",
  "ecuador12345",
  "administrador1",
]);

function derivarScrypt(
  contrasenaPlana: string,
  salt: string,
  opciones?: { N: number; r: number; p: number }
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const callback = (err: Error | null, derivedKey: Buffer) => {
      if (err) reject(err);
      else resolve(derivedKey);
    };
    if (opciones) {
      scryptCallback(contrasenaPlana, salt, LONGITUD_CLAVE, opciones, callback);
    } else {
      scryptCallback(contrasenaPlana, salt, LONGITUD_CLAVE, callback);
    }
  });
}

/**
 * Hash resistente a fuerza bruta (scrypt endurecido N=16384, r=8, p=1 + salt 16 bytes)
 * usando Node crypto nativo sin binarios C++ externos (MITRE T1110 / CWE-916).
 */
export async function hashearContrasena(contrasenaPlana: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivada = await derivarScrypt(contrasenaPlana, salt, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `scrypt2$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derivada.toString("hex")}`;
}

/**
 * Verifica contraseñas en tiempo constante (soporta formato heredado scrypt$ y endurecido scrypt2$).
 */
export async function verificarContrasena(
  contrasenaPlana: string,
  hashAlmacenado: string
): Promise<boolean> {
  const partes = hashAlmacenado.split("$");

  // Formato heredado v1: scrypt$<salt>$<hash>
  if (partes.length === 3 && partes[0] === "scrypt") {
    const [, salt, hashHex] = partes;
    if (!salt || !hashHex) return false;
    const derivada = await derivarScrypt(contrasenaPlana, salt);
    const original = Buffer.from(hashHex, "hex");
    if (derivada.length !== original.length) return false;
    return timingSafeEqual(derivada, original);
  }

  // Formato endurecido v2: scrypt2$<N>$<r>$<p>$<salt>$<hash>
  if (partes.length === 6 && partes[0] === "scrypt2") {
    const n = Number(partes[1]);
    const r = Number(partes[2]);
    const p = Number(partes[3]);
    const salt = partes[4];
    const hashHex = partes[5];
    if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p) || !salt || !hashHex) {
      return false;
    }
    const derivada = await derivarScrypt(contrasenaPlana, salt, { N: n, r, p });
    const original = Buffer.from(hashHex, "hex");
    if (derivada.length !== original.length) return false;
    return timingSafeEqual(derivada, original);
  }

  return false;
}

/**
 * Hash dummy para igualar tiempos de respuesta cuando el correo no existe (mitiga CWE-208).
 */
export const HASH_DUMMY_TIEMPO_CONSTANTE =
  "scrypt2$16384$8$1$0123456789abcdef0123456789abcdef$" + "0".repeat(128);

/**
 * Valida la política de contraseñas alineada con NIST SP 800-63B y CWE-521.
 */
export function validarPoliticaContrasena(contrasena: string): {
  valida: boolean;
  mensaje?: string;
} {
  if (contrasena.length < 12) {
    return { valida: false, mensaje: "La contraseña debe tener al menos 12 caracteres." };
  }
  if (contrasena.length > 200) {
    return { valida: false, mensaje: "La contraseña no puede superar los 200 caracteres." };
  }
  if (!/[A-Z]/.test(contrasena) || !/[a-z]/.test(contrasena) || !/\d/.test(contrasena)) {
    return {
      valida: false,
      mensaje: "Incluye al menos una letra mayúscula, una minúscula y un número.",
    };
  }
  const normalizada = contrasena.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (CONTRASENAS_COMUNES_BLOQUEADAS.has(normalizada)) {
    return {
      valida: false,
      mensaje: "Esa contraseña es muy común. Elige una combinación más personal y segura.",
    };
  }
  return { valida: true };
}
