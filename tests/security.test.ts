import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cifrarDatoSensible,
  descifrarDatoSensible,
  hashCiegoDeterministico,
} from "../src/core/security/encryption";
import { sanitizarCeldaCsv } from "../src/core/security/csv-sanitize";
import { esOrigenPermitido } from "../src/core/security/origin-check";
import {
  hashearContrasena,
  validarPoliticaContrasena,
  verificarContrasena,
} from "../src/core/security/password";
import { LimitadorPeticiones } from "../src/core/security/rate-limiter";
import {
  esRutaInternaSegura,
  esUrlExternaSegura,
  sanitizarNumeroWhatsApp,
} from "../src/core/security/safe-url";

const CLAVE_PRUEBA_HEX = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

describe("Cifrado autenticado AES-256-GCM (LOPDP / 2FA)", () => {
  it("cifra y descifra correctamente generando IV único cada vez", () => {
    const secreto = "JBSWY3DPEHPK3PXP-dato-personal-ec";
    const c1 = cifrarDatoSensible(secreto, CLAVE_PRUEBA_HEX);
    const c2 = cifrarDatoSensible(secreto, CLAVE_PRUEBA_HEX);

    assert.notEqual(c1, c2, "Cada cifrado debe usar un IV distinto");
    assert.ok(c1.startsWith("v1:"));
    assert.equal(descifrarDatoSensible(c1, CLAVE_PRUEBA_HEX), secreto);
    assert.equal(descifrarDatoSensible(c2, CLAVE_PRUEBA_HEX), secreto);
  });

  it("rechaza payloads manipulados (integridad GCM)", () => {
    const cifrado = cifrarDatoSensible("dato-sensible", CLAVE_PRUEBA_HEX);
    const partes = cifrado.split(":");
    const alterado = `${partes[0]}:${partes[1]}:${partes[2]}:${partes[3]!.replace(/^./, (c) => (c === "a" ? "b" : "a"))}`;

    assert.throws(() => descifrarDatoSensible(alterado, CLAVE_PRUEBA_HEX));
  });

  it("falla cerrado (fail-closed) si falta clave o es demasiado corta", () => {
    assert.throws(() => cifrarDatoSensible("prueba", "clave-corta"));
  });

  it("genera hash ciego determinístico normalizado", () => {
    const h1 = hashCiegoDeterministico("Usuario@Ecuador.EC ", CLAVE_PRUEBA_HEX);
    const h2 = hashCiegoDeterministico("usuario@ecuador.ec", CLAVE_PRUEBA_HEX);
    assert.equal(h1, h2);
    assert.equal(h1.length, 64);
  });
});

describe("Hashing scrypt y Política de Contraseñas (NIST 800-63B)", () => {
  it("hashea con scrypt2 endurecido y verifica correctamente", async () => {
    const hash = await hashearContrasena("OxigenoEcuador2026!");
    assert.ok(hash.startsWith("scrypt2$16384$8$1$"));
    assert.equal(await verificarContrasena("OxigenoEcuador2026!", hash), true);
    assert.equal(await verificarContrasena("OtraClaveDistinta99", hash), false);
  });

  it("aplica la política de contraseñas seguras", () => {
    assert.equal(validarPoliticaContrasena("corta1A").valida, false);
    assert.equal(validarPoliticaContrasena("sinnumerosmayus").valida, false);
    assert.equal(validarPoliticaContrasena("Password1234").valida, false);
    assert.equal(validarPoliticaContrasena("QuitoClinica2026!").valida, true);
  });
});

describe("Protección XSS, Open Redirect y WhatsApp E.164", () => {
  it("bloquea esquemas peligrosos en URLs externas", () => {
    assert.equal(esUrlExternaSegura("javascript:alert(1)"), false);
    assert.equal(esUrlExternaSegura("data:text/html,<script>alert(1)</script>"), false);
    assert.equal(esUrlExternaSegura("http://inseguro.com"), false);
    assert.equal(esUrlExternaSegura("https://instagram.com/oxygenceuticals_ec"), true);
  });

  it("bloquea open redirect en rutas internas", () => {
    assert.equal(esRutaInternaSegura("//evil.com"), false);
    assert.equal(esRutaInternaSegura("/\\evil.com"), false);
    assert.equal(esRutaInternaSegura("/tratamientos"), true);
  });

  it("sanitiza y valida números E.164", () => {
    assert.equal(sanitizarNumeroWhatsApp("+593 99-123-4567"), "593991234567");
    assert.throws(() => sanitizarNumeroWhatsApp("abc123"));
  });
});

describe("Protección CSRF Origin Check (CWE-352)", () => {
  it("permite mismo origen y rechaza cross-site", () => {
    const reqOk = new Request("https://oxy-ec.com/api/admin/media-signature", {
      method: "POST",
      headers: { host: "oxy-ec.com", origin: "https://oxy-ec.com" },
    });
    const reqMal = new Request("https://oxy-ec.com/api/admin/media-signature", {
      method: "POST",
      headers: { host: "oxy-ec.com", origin: "https://atacante.evil" },
    });

    assert.equal(esOrigenPermitido(reqOk), true);
    assert.equal(esOrigenPermitido(reqMal), false);
  });
});

describe("Neutralización CSV Injection y Rate Limiter", () => {
  it("neutraliza fórmulas peligrosas al inicio de celda", () => {
    assert.equal(sanitizarCeldaCsv("=CMD|' /C calc'!A0"), `"'=CMD|' /C calc'!A0"`);
    assert.equal(sanitizarCeldaCsv("+SUM(A1:A2)"), `"'+SUM(A1:A2)"`);
    assert.equal(sanitizarCeldaCsv("Moisture Aqua Serum"), `"Moisture Aqua Serum"`);
  });

  it("bloquea tras superar el límite de intentos", () => {
    const lim = new LimitadorPeticiones(2, 60_000);
    assert.equal(lim.verificarYConsumir("ip:1").permitido, true);
    assert.equal(lim.verificarYConsumir("ip:1").permitido, true);
    assert.equal(lim.verificarYConsumir("ip:1").permitido, false);
    lim.reiniciar("ip:1");
    assert.equal(lim.verificarYConsumir("ip:1").permitido, true);
  });
});
