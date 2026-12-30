import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "crypto";

const ALGORITMO = "aes-256-gcm";
const VERSION = "v1";
const LONGITUD_IV = 12; // 96 bits recomendado por NIST SP 800-38D para GCM
const LONGITUD_TAG = 16; // 128 bits de autenticación de integridad

/**
 * Obtiene y valida la clave maestra de cifrado de datos sensibles (fail-closed).
 * Acepta 64 caracteres hexadecimales (32 bytes) o una frase secreta >= 32 caracteres
 * derivada mediante SHA-256 a exactamente 32 bytes.
 */
function obtenerClaveMaestra(claveExplicita?: string): Buffer {
  const cruda = (claveExplicita ?? process.env.DATA_ENCRYPTION_KEY ?? "").trim();
  if (cruda.length < 32) {
    throw new Error(
      "DATA_ENCRYPTION_KEY no está configurada o tiene menos de 32 caracteres. Cifrado bloqueado por seguridad (fail-closed)."
    );
  }

  if (/^[0-9a-fA-F]{64}$/.test(cruda)) {
    return Buffer.from(cruda, "hex");
  }

  return createHash("sha256").update(cruda, "utf8").digest();
}

/**
 * Cifra un dato sensible (PII según LOPDP Ecuador o secretos TOTP 2FA)
 * con cifrado autenticado AES-256-GCM e IV aleatorio único por operación.
 * Formato de salida: v1:<iv_hex>:<tag_hex>:<ciphertext_hex>
 */
export function cifrarDatoSensible(textoPlano: string, claveExplicita?: string): string {
  const clave = obtenerClaveMaestra(claveExplicita);
  const iv = randomBytes(LONGITUD_IV);
  const cipher = createCipheriv(ALGORITMO, clave, iv, { authTagLength: LONGITUD_TAG });

  const cifrado = Buffer.concat([cipher.update(textoPlano, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${VERSION}:${iv.toString("hex")}:${tag.toString("hex")}:${cifrado.toString("hex")}`;
}

/**
 * Descifra y verifica la autenticidad/integridad de un payload AES-256-GCM.
 * Lanza error si fue alterado o si la clave no coincide (protección contra manipulación).
 */
export function descifrarDatoSensible(payloadCifrado: string, claveExplicita?: string): string {
  const partes = payloadCifrado.split(":");
  if (partes.length !== 4 || partes[0] !== VERSION) {
    throw new Error("Formato de dato cifrado inválido o versión no soportada.");
  }

  const [, ivHex, tagHex, textoHex] = partes;
  if (!ivHex || !tagHex || textoHex === undefined) {
    throw new Error("Payload cifrado incompleto.");
  }

  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const cifrado = Buffer.from(textoHex, "hex");

  if (iv.length !== LONGITUD_IV || tag.length !== LONGITUD_TAG) {
    throw new Error("Longitud de IV o etiqueta de autenticación inválida.");
  }

  const clave = obtenerClaveMaestra(claveExplicita);
  const decipher = createDecipheriv(ALGORITMO, clave, iv, { authTagLength: LONGITUD_TAG });
  decipher.setAuthTag(tag);

  const plano = Buffer.concat([decipher.update(cifrado), decipher.final()]);
  return plano.toString("utf8");
}

/**
 * Genera un índice ciego determinístico (HMAC-SHA256) para búsquedas exactas
 * de identificadores sensibles sin almacenar el valor en texto plano.
 */
export function hashCiegoDeterministico(valor: string, claveExplicita?: string): string {
  const clave = obtenerClaveMaestra(claveExplicita);
  return createHmac("sha256", clave).update(valor.trim().toLowerCase(), "utf8").digest("hex");
}
