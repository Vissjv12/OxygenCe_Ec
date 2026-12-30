"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { registrarEventoPublico } from "@/core/analytics/track-client";
import type { ConfiguracionWhatsApp } from "@/modules/settings/domain/entities";
import { ProductVisualPlaceholder } from "@/modules/storefront/presentation/ProductVisualPlaceholder";
import type { ProductoRecomendadoQuiz } from "../application/recommend-service";
import {
  OPCIONES_CLIMA,
  OPCIONES_EDAD,
  OPCIONES_PREOCUPACION,
  OPCIONES_SENSIBILIDAD,
  type ClimaUsuario,
  type PreocupacionPiel,
  type RangoEdad,
  type SensibilidadIngrediente,
} from "../domain/quiz-config";

interface SkinQuizExperienceProps {
  whatsapp: ConfiguracionWhatsApp;
}

// 0: Bienvenida | 1: Nombre | 2: Saludo | 3: Edad | 4: Preocupación | 5: Clima | 6: Sensibilidades | 7: Pre-resultados | 8: Resultados
type PasoQuiz = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export function SkinQuizExperience({ whatsapp }: SkinQuizExperienceProps) {
  const [paso, setPaso] = useState<PasoQuiz>(0);
  const [nombre, setNombre] = useState("");
  const [edad, setEdad] = useState<RangoEdad | null>(null);
  const [preocupaciones, setPreocupaciones] = useState<PreocupacionPiel[]>([]);
  const [clima, setClima] = useState<ClimaUsuario | null>(null);
  const [sensibilidades, setSensibilidades] = useState<SensibilidadIngrediente[]>([]);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [recomendados, setRecomendados] = useState<ProductoRecomendadoQuiz[]>([]);
  const [expandidos, setExpandidos] = useState<Record<string, boolean>>({});

  const porcentaje = paso >= 1 && paso <= 6 ? Math.round(((paso - 1) / 6) * 100) : 100;

  const puedeAvanzar = (() => {
    if (paso === 1) return nombre.trim().length >= 2;
    if (paso === 2) return true;
    if (paso === 3) return edad !== null;
    if (paso === 4) return preocupaciones.length >= 1;
    if (paso === 5) return clima !== null;
    if (paso === 6) return sensibilidades.length >= 1;
    return true;
  })();

  const alternarPreocupacion = (val: PreocupacionPiel) => {
    setPreocupaciones((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const alternarSensibilidad = (val: SensibilidadIngrediente) => {
    if (val === "ninguno") {
      setSensibilidades(["ninguno"]);
      return;
    }
    setSensibilidades((prev) => {
      const sinNinguno = prev.filter((item) => item !== "ninguno");
      return sinNinguno.includes(val)
        ? sinNinguno.filter((item) => item !== val)
        : [...sinNinguno, val];
    });
  };

  const obtenerResultados = async () => {
    if (!edad || !clima) return;
    setCargando(true);
    setError("");

    try {
      const res = await fetch("/api/quiz/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          edad,
          preocupaciones,
          clima,
          sensibilidades,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "No se pudieron obtener tus recomendaciones.");
      }
      setRecomendados(data.recomendados ?? []);
      setPaso(8);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error al calcular tu rutina.");
    } finally {
      setCargando(false);
    }
  };

  const reiniciarQuiz = () => {
    setPaso(0);
    setNombre("");
    setEdad(null);
    setPreocupaciones([]);
    setClima(null);
    setSensibilidades([]);
    setRecomendados([]);
    setError("");
    setExpandidos({});
  };

  const construirUrlWhatsAppRutina = (): string => {
    const digitos = whatsapp.numero.replace(/[^0-9]/g, "");
    if (!digitos) return "#";

    const edadTexto = OPCIONES_EDAD.find((e) => e.valor === edad)?.etiqueta ?? "";
    const climaTexto = OPCIONES_CLIMA.find((c) => c.valor === clima)?.etiqueta ?? "";
    const preocTexto = preocupaciones
      .map((p) => OPCIONES_PREOCUPACION.find((o) => o.valor === p)?.etiqueta)
      .filter(Boolean)
      .join(", ");
    const listaProductos = recomendados.map((p) => `- ${p.nombre}`).join("\n");

    const mensaje = [
      `Hola, soy ${nombre.trim()}. Acabo de completar el Quiz de Piel en OxygenCeuticals Ecuador:`,
      `• Edad: ${edadTexto}`,
      `• Necesidad principal: ${preocTexto}`,
      `• Clima: ${climaTexto}`,
      listaProductos ? `\nProductos recomendados:\n${listaProductos}` : "",
      `\nQuisiera recibir asesoría y precios disponibles.`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
  };

  const construirUrlWhatsAppProducto = (p: ProductoRecomendadoQuiz): string => {
    const digitos = whatsapp.numero.replace(/[^0-9]/g, "");
    if (!digitos) return "#";
    const precio = p.mostrarPrecio ? Number(p.precioUsd).toFixed(2) : "Consultar";
    const mensaje = whatsapp.plantillaProducto
      .replaceAll("{producto}", p.nombre)
      .replaceAll("{presentacion}", "Recomendado en Quiz de Piel")
      .replaceAll("{precio}", precio)
      .replaceAll("{enlace}", "")
      .replace(/\s{2,}/g, " ")
      .trim();

    return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
  };

  return (
    <div className="relative min-h-[78vh] overflow-hidden bg-[#fafafa] px-4 py-12 sm:px-6 sm:py-16">
      {/* Burbujas decorativas de oxígeno fieles al estilo del quiz original */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full w-64 opacity-50 sm:w-96"
        viewBox="0 0 300 600"
        fill="none"
      >
        <circle cx="240" cy="95" r="70" fill="#bae6fd" opacity="0.45" />
        <circle cx="170" cy="210" r="32" fill="#7dd3fc" opacity="0.35" />
        <circle cx="255" cy="310" r="95" fill="#e0f2fe" opacity="0.65" />
        <circle cx="195" cy="450" r="46" fill="#93c5fd" opacity="0.3" />
        <circle cx="265" cy="540" r="64" fill="#bae6fd" opacity="0.4" />
      </svg>

      <div className="relative mx-auto flex min-h-[60vh] max-w-3xl flex-col justify-center">
        {/* PASO 0: Bienvenida */}
        {paso === 0 && (
          <div className="mx-auto max-w-xl space-y-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-oxy-ice px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-oxy-blue">
              <Sparkles className="h-3.5 w-3.5" />
              Consulta de Piel · OxygenCeuticals Ecuador
            </span>
            <h1 className="font-serif text-3xl font-semibold leading-tight text-oxy-title sm:text-4xl">
              Bienvenido al Quiz de Piel de OxygenCeuticals
            </h1>
            <p className="text-base leading-relaxed text-oxy-body">
              Responde 6 preguntas rápidas para descubrir las necesidades únicas de tu piel y
              recibir una recomendación personalizada de productos disponibles en Ecuador.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setPaso(1)}
                className="cursor-pointer rounded-[25px] bg-oxy-blue px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-oxy-blue-dark"
              >
                Comenzar ahora
              </button>
            </div>
          </div>
        )}

        {/* PASO 1: Nombre */}
        {paso === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (puedeAvanzar) setPaso(2);
            }}
            className="mx-auto w-full max-w-lg space-y-6 text-center"
          >
            <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
              Antes de comenzar... ¿cómo te llamas?
            </h2>
            <input
              type="text"
              autoFocus
              required
              maxLength={80}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Escribe tu nombre aquí"
              className="w-full border-b-2 border-oxy-blue/40 bg-transparent py-3 text-center text-xl text-oxy-title outline-none placeholder:text-oxy-blue/50 focus:border-oxy-blue"
            />
            <div className="pt-2">
              <button
                type="submit"
                disabled={!puedeAvanzar}
                className="cursor-pointer rounded-[25px] bg-oxy-blue px-10 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:cursor-not-allowed disabled:opacity-45"
              >
                Continuar
              </button>
            </div>
            <p className="text-xs text-oxy-body/80">
              Privacidad (LOPDP Ecuador): tus respuestas solo se usan en este momento para
              recomendarte productos y no guardamos tus datos personales.{" "}
              <Link href="/privacidad" className="text-oxy-blue underline hover:opacity-80">
                Ver política de privacidad
              </Link>
              .
            </p>
          </form>
        )}

        {/* PASO 2: Saludo personalizado */}
        {paso === 2 && (
          <div className="mx-auto max-w-lg space-y-6 text-center">
            <h2 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
              ¡Hola {nombre.trim()}! Qué gusto conocerte.
            </h2>
            <p className="text-base text-oxy-body">
              Ahora analizaremos tu edad, las necesidades de tu piel, el clima donde vives y
              posibles sensibilidades.
            </p>
            <div>
              <button
                type="button"
                onClick={() => setPaso(3)}
                className="cursor-pointer rounded-[25px] bg-oxy-blue px-10 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: Edad (Selección única, avanza automático) */}
        {paso === 3 && (
          <div className="mx-auto w-full max-w-xl space-y-6">
            <h2 className="text-center font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
              ¿Cuál es tu edad?
            </h2>
            <div className="space-y-3">
              {OPCIONES_EDAD.map((op) => {
                const elegida = edad === op.valor;
                return (
                  <button
                    key={op.valor}
                    type="button"
                    onClick={() => {
                      setEdad(op.valor);
                      setPaso(4);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border px-5 py-4 text-left text-base font-medium transition ${
                      elegida
                        ? "border-oxy-blue bg-oxy-blue text-white shadow-xs"
                        : "border-stone-200 bg-[#e6eaef]/75 text-oxy-title hover:border-oxy-blue hover:bg-oxy-ice"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        elegida ? "border-white bg-white" : "border-stone-400 bg-white"
                      }`}
                    >
                      {elegida && <span className="h-2.5 w-2.5 rounded-full bg-oxy-blue" />}
                    </span>
                    <span>{op.etiqueta}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PASO 4: Principal preocupación (Multi-selección) */}
        {paso === 4 && (
          <div className="mx-auto w-full max-w-xl space-y-6">
            <div className="text-center space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
                ¿Cuál es la principal preocupación de tu piel?
              </h2>
              <p className="text-xs text-oxy-body">Puedes elegir una o varias opciones</p>
            </div>
            <div className="space-y-2.5">
              {OPCIONES_PREOCUPACION.map((op) => {
                const marcada = preocupaciones.includes(op.valor);
                return (
                  <button
                    key={op.valor}
                    type="button"
                    onClick={() => alternarPreocupacion(op.valor)}
                    className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border px-5 py-3.5 text-left text-base font-medium transition ${
                      marcada
                        ? "border-oxy-blue bg-oxy-blue text-white shadow-xs"
                        : "border-stone-200 bg-[#e6eaef]/75 text-oxy-title hover:border-oxy-blue hover:bg-oxy-ice"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                        marcada ? "border-white bg-white text-oxy-blue" : "border-stone-400 bg-white"
                      }`}
                    >
                      {marcada && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span>{op.etiqueta}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-center pt-2">
              <button
                type="button"
                disabled={!puedeAvanzar}
                onClick={() => setPaso(5)}
                className="cursor-pointer rounded-[25px] bg-oxy-blue px-10 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:cursor-not-allowed disabled:opacity-45"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* PASO 5: Clima (Selección única, avanza automático) */}
        {paso === 5 && (
          <div className="mx-auto w-full max-w-xl space-y-6">
            <h2 className="text-center font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
              ¿Cuál describe mejor el clima donde vives?
            </h2>
            <div className="space-y-3">
              {OPCIONES_CLIMA.map((op) => {
                const elegida = clima === op.valor;
                return (
                  <button
                    key={op.valor}
                    type="button"
                    onClick={() => {
                      setClima(op.valor);
                      setPaso(6);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border px-5 py-4 text-left text-base font-medium transition ${
                      elegida
                        ? "border-oxy-blue bg-oxy-blue text-white shadow-xs"
                        : "border-stone-200 bg-[#e6eaef]/75 text-oxy-title hover:border-oxy-blue hover:bg-oxy-ice"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        elegida ? "border-white bg-white" : "border-stone-400 bg-white"
                      }`}
                    >
                      {elegida && <span className="h-2.5 w-2.5 rounded-full bg-oxy-blue" />}
                    </span>
                    <span>{op.etiqueta}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PASO 6: Sensibilidad a ingredientes (Multi-selección) */}
        {paso === 6 && (
          <div className="mx-auto w-full max-w-xl space-y-6">
            <div className="text-center space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
                ¿Tu piel es sensible a alguno de estos ingredientes?
              </h2>
              <p className="text-xs text-oxy-body">
                Excluiremos automáticamente los productos que los contengan
              </p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {OPCIONES_SENSIBILIDAD.map((op) => {
                const marcada = sensibilidades.includes(op.valor);
                return (
                  <button
                    key={op.valor}
                    type="button"
                    onClick={() => alternarSensibilidad(op.valor)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                      op.valor === "ninguno" ? "sm:col-span-2" : ""
                    } ${
                      marcada
                        ? "border-oxy-blue bg-oxy-blue text-white shadow-xs"
                        : "border-stone-200 bg-[#e6eaef]/75 text-oxy-title hover:border-oxy-blue hover:bg-oxy-ice"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                        marcada ? "border-white bg-white text-oxy-blue" : "border-stone-400 bg-white"
                      }`}
                    >
                      {marcada && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span>{op.etiqueta}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-center pt-2">
              <button
                type="button"
                disabled={!puedeAvanzar}
                onClick={() => setPaso(7)}
                className="cursor-pointer rounded-[25px] bg-oxy-blue px-10 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:cursor-not-allowed disabled:opacity-45"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* PASO 7: Pre-resultados */}
        {paso === 7 && (
          <div className="mx-auto max-w-xl space-y-6 text-center">
            <h2 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
              ¡Tus resultados están listos, {nombre.trim()}!
            </h2>
            <p className="text-base leading-relaxed text-oxy-body">
              Si deseas recibir una recomendación aún más personalizada sobre tu rutina en Ecuador,
              también podrás enviarnos tus resultados directamente por WhatsApp.
            </p>
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <div>
              <button
                type="button"
                disabled={cargando}
                onClick={() => void obtenerResultados()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-oxy-blue-dark disabled:opacity-60"
              >
                {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{cargando ? "Analizando tu piel..." : "Ver mis resultados"}</span>
              </button>
            </div>
          </div>
        )}

        {/* PASO 8: Pantalla de Resultados Personalizados (2 columnas + WhatsApp de rutina) */}
        {paso === 8 && (
          <div className="space-y-8">
            <div className="space-y-3 text-center">
              <span className="inline-block rounded-full bg-oxy-ice px-4 py-1 text-xs font-semibold uppercase tracking-wider text-oxy-blue">
                Rutina Sugerida para Ti
              </span>
              <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-4xl">
                {nombre.trim()}, creemos que estos productos son ideales para tu piel
              </h2>
              <p className="mx-auto max-w-2xl text-sm text-oxy-body">
                Seleccionados de nuestro catálogo disponible en Ecuador según tus respuestas.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={construirUrlWhatsAppRutina()}
                  onClick={() =>
                    registrarEventoPublico({
                      tipo: "clic_whatsapp_general",
                      referencia: "Quiz de Piel (Rutina completa)",
                    })
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[25px] bg-whatsapp px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-whatsapp-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enviar mi rutina recomendada por WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={reiniciarQuiz}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[25px] border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-oxy-title transition hover:border-oxy-blue hover:text-oxy-blue"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Repetir quiz</span>
                </button>
              </div>
            </div>

            {recomendados.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center space-y-4">
                <p className="text-base font-medium text-oxy-title">
                  Con tus respuestas preferimos darte una recomendación personalizada directa.
                </p>
                <a
                  href={construirUrlWhatsAppRutina()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-3 text-sm font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4 text-whatsapp" />
                  <span>Hablar con un especialista por WhatsApp</span>
                </a>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {recomendados.map((prod) => {
                  const abierto = Boolean(expandidos[prod.id]);
                  const descripcion = prod.resumenCorto || prod.detalles || "";
                  return (
                    <article
                      key={prod.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:shadow-md"
                    >
                      <Link
                        href={`/productos/${prod.slug}`}
                        className="relative aspect-square w-full bg-oxy-surface"
                      >
                        {prod.imagenUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={prod.imagenUrl}
                            alt={prod.nombre}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ProductVisualPlaceholder
                            nombre={prod.nombre}
                            linea={prod.lineaNombre}
                          />
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-oxy-blue shadow-xs">
                          {prod.categoriaNombre}
                        </span>
                      </Link>

                      <div className="flex flex-1 flex-col justify-between p-5 space-y-4 text-center">
                        <div className="space-y-2">
                          <Link
                            href={`/productos/${prod.slug}`}
                            className="block text-lg font-bold text-oxy-title hover:text-oxy-blue"
                          >
                            {prod.nombre}
                          </Link>

                          <p className="rounded-lg bg-oxy-ice/75 px-3 py-1.5 text-xs font-medium text-oxy-blue">
                            {prod.razonRecomendacion}
                          </p>

                          {descripcion && (
                            <div className="text-xs leading-relaxed text-oxy-body">
                              <p className={abierto ? "" : "line-clamp-2"}>{descripcion}</p>
                              {descripcion.length > 95 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandidos((prev) => ({ ...prev, [prod.id]: !abierto }))
                                  }
                                  className="mt-1 cursor-pointer font-semibold text-oxy-blue hover:underline"
                                >
                                  {abierto ? "Ver menos" : "Leer más"}
                                </button>
                              )}
                            </div>
                          )}

                          <p className="pt-1 text-base font-bold text-oxy-title">
                            {prod.mostrarPrecio
                              ? `$${Number(prod.precioUsd).toFixed(2)} USD`
                              : "Consultar precio"}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            href={`/productos/${prod.slug}`}
                            className="rounded-[25px] bg-oxy-blue py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-oxy-blue-dark"
                          >
                            Ver producto
                          </Link>
                          <a
                            href={construirUrlWhatsAppProducto(prod)}
                            onClick={() =>
                              registrarEventoPublico({
                                tipo: "clic_whatsapp_producto",
                                productoId: prod.id,
                                referencia: prod.nombre,
                              })
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-[25px] border border-oxy-blue bg-white py-2.5 text-xs font-semibold text-oxy-blue transition hover:bg-oxy-ice"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Barra de progreso inferior y botones < > en pasos 1..6 (fiel al diseño RevenueHunt) */}
        {paso >= 1 && paso <= 6 && (
          <div className="mt-12 flex items-center justify-between gap-4 border-t border-stone-200 pt-5">
            <div className="flex-1 space-y-1.5">
              <p className="text-xs font-semibold text-oxy-blue">{porcentaje}% completado</p>
              <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-oxy-blue transition-all duration-300"
                  style={{ width: `${Math.max(porcentaje, 8)}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaso((p) => (p > 0 ? ((p - 1) as PasoQuiz) : 0))}
                aria-label="Pregunta anterior"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-oxy-blue text-white transition hover:bg-oxy-blue-dark"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                disabled={!puedeAvanzar}
                onClick={() => setPaso((p) => ((p + 1) as PasoQuiz))}
                aria-label="Siguiente pregunta"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-oxy-blue text-white transition hover:bg-oxy-blue-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
