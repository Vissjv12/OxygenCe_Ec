"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, MessageCircle, Search, X } from "lucide-react";
import type { TaxonomiasCatalogo } from "@/modules/catalog/domain/entities";
import type { ConfiguracionGlobalCompleta } from "@/modules/settings/domain/entities";

interface StorefrontHeaderProps {
  config: ConfiguracionGlobalCompleta;
  taxonomias: TaxonomiasCatalogo;
  seccionesActivas: Record<string, boolean>;
  whatsappGeneralHref: string;
}

export function StorefrontHeader({
  config,
  taxonomias,
  seccionesActivas,
  whatsappGeneralHref,
}: StorefrontHeaderProps) {
  const router = useRouter();
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [consulta, setConsulta] = useState("");
  const [drawerMovil, setDrawerMovil] = useState(false);
  const [megaAbierto, setMegaAbierto] = useState(false);
  const cierreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaContenedorRef = useRef<HTMLDivElement | null>(null);

  const abrirMega = () => {
    if (cierreTimerRef.current) {
      clearTimeout(cierreTimerRef.current);
      cierreTimerRef.current = null;
    }
    setMegaAbierto(true);
  };

  const programarCierreMega = () => {
    if (cierreTimerRef.current) {
      clearTimeout(cierreTimerRef.current);
    }
    cierreTimerRef.current = setTimeout(() => {
      setMegaAbierto(false);
      cierreTimerRef.current = null;
    }, 240);
  };

  const cerrarMegaInmediato = () => {
    if (cierreTimerRef.current) {
      clearTimeout(cierreTimerRef.current);
      cierreTimerRef.current = null;
    }
    setMegaAbierto(false);
  };

  useEffect(() => {
    if (!megaAbierto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarMegaInmediato();
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        megaContenedorRef.current &&
        !megaContenedorRef.current.contains(e.target as Node)
      ) {
        cerrarMegaInmediato();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [megaAbierto]);

  useEffect(() => {
    return () => {
      if (cierreTimerRef.current) clearTimeout(cierreTimerRef.current);
    };
  }, []);

  const mostrarAnuncio =
    (seccionesActivas["anuncio_superior"] ?? true) &&
    config.redesContacto.anuncioTexto.trim().length > 0;
  const mostrarTratamientos = Boolean(seccionesActivas["tratamientos_ec"]);
  const mostrarQuiz = seccionesActivas["quiz_piel"] ?? true;
  const mostrarNosotros = seccionesActivas["nosotros"] ?? true;

  const manejarBusqueda = (e: React.FormEvent) => {
    e.preventDefault();
    const q = consulta.trim();
    setBuscadorAbierto(false);
    setDrawerMovil(false);
    router.push(q ? `/productos?q=${encodeURIComponent(q)}` : "/productos");
  };

  return (
    <>
      {mostrarAnuncio && (
        <div className="bg-oxy-blue px-4 py-2.5 text-center text-xs sm:text-sm font-normal tracking-wide text-white">
          {config.redesContacto.anuncioTexto}
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-oxy-border bg-white/98 backdrop-blur-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Fila superior: Menú móvil / Logo centrado / Buscador + WhatsApp (Sin Login ni Carrito) */}
          <div className="grid grid-cols-3 items-center py-4">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setDrawerMovil(true)}
                className="cursor-pointer rounded-full p-2 text-oxy-blue hover:bg-oxy-ice md:hidden"
                aria-label="Abrir menú"
              >
                <Menu className="h-6 w-6" />
              </button>
              <span className="hidden items-center gap-1.5 text-xs text-oxy-body md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-whatsapp" />
                <span>Ecuador</span>
              </span>
            </div>

            {/* Logo fiel al estilo OxygenCeuticals */}
            <Link href="/" className="group flex flex-col items-center justify-center text-center">
              <div className="flex items-center gap-2.5">
                <svg className="h-9 w-9 shrink-0 text-oxy-blue" viewBox="0 0 40 40" fill="none">
                  <circle
                    cx="20"
                    cy="20"
                    r="17"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx="20"
                    cy="20"
                    r="12"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeDasharray="1.5 2.5"
                  />
                  <circle cx="16" cy="17" r="3" fill="#355f8a" opacity="0.22" />
                  <circle cx="24" cy="22" r="4" fill="#355f8a" opacity="0.16" />
                  <text
                    x="20"
                    y="24"
                    textAnchor="middle"
                    fill="#355f8a"
                    fontSize="11"
                    fontWeight="700"
                  >
                    O₂
                  </text>
                </svg>
                <div className="text-left leading-tight">
                  <span className="block font-serif text-xl sm:text-2xl font-semibold tracking-tight text-oxy-blue">
                    OxygenCeuticals
                  </span>
                  <span className="block text-[11px] tracking-widest text-oxy-body">
                    {config.redesContacto.marcaTagline}
                  </span>
                </div>
              </div>
            </Link>

            {/* Utilidades derechas: solo Buscador y WhatsApp */}
            <div className="flex items-center justify-end gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setBuscadorAbierto((v) => !v)}
                className="cursor-pointer rounded-full p-2 text-oxy-blue transition hover:bg-oxy-ice"
                aria-label="Buscar productos"
              >
                {buscadorAbierto ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              </button>

              <a
                href={whatsappGeneralHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[25px] bg-oxy-blue px-3.5 py-2 text-xs font-medium text-white transition hover:bg-oxy-blue-dark"
                aria-label="Contactar por WhatsApp"
              >
                <MessageCircle className="h-4 w-4 text-whatsapp" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Barra de búsqueda desplegable */}
          {buscadorAbierto && (
            <form
              onSubmit={manejarBusqueda}
              className="border-t border-oxy-border py-3 flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
                <input
                  type="text"
                  autoFocus
                  value={consulta}
                  onChange={(e) => setConsulta(e.target.value)}
                  placeholder="Buscar por nombre, sérum, limpiador, ácido hialurónico..."
                  className="w-full rounded-[25px] border border-slate-200 bg-oxy-ice/40 py-2.5 pl-10 pr-4 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-[25px] bg-oxy-blue px-6 py-2.5 text-sm font-medium text-white hover:bg-oxy-blue-dark"
              >
                Buscar
              </button>
            </form>
          )}

          {/* Navegación principal centrada (escritorio) */}
          <nav
            className="relative hidden items-center justify-center gap-8 text-sm uppercase tracking-wide text-oxy-blue md:flex"
            aria-label="Navegación principal"
          >
            <Link href="/" className="pb-3.5 pt-2 transition hover:opacity-75">
              Inicio
            </Link>

            <Link href="/productos?destacados=1" className="pb-3.5 pt-2 transition hover:opacity-75">
              Más Vendidos
            </Link>

            <Link href="/productos?ofertas=1" className="pb-3.5 pt-2 transition hover:opacity-75">
              Ofertas
            </Link>

            {/* Mega-menú PRODUCTOS de 4 columnas (sin brecha vertical y con cierre suave) */}
            <div
              ref={megaContenedorRef}
              className="static flex items-center"
              onMouseEnter={abrirMega}
              onMouseLeave={programarCierreMega}
            >
              <div className="inline-flex items-center gap-1 pb-3.5 pt-2">
                <Link
                  href="/productos"
                  onClick={cerrarMegaInmediato}
                  className="font-medium transition hover:opacity-75"
                >
                  Productos
                </Link>
                <button
                  type="button"
                  onClick={() => (megaAbierto ? cerrarMegaInmediato() : abrirMega())}
                  aria-expanded={megaAbierto}
                  aria-label="Desplegar categorías de productos"
                  className="cursor-pointer rounded p-0.5 transition hover:bg-oxy-ice"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      megaAbierto ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {megaAbierto && (
                <div
                  onMouseEnter={abrirMega}
                  onMouseLeave={programarCierreMega}
                  className="absolute left-0 right-0 top-full z-50 -mt-1 pt-1"
                >
                  <div className="border-t border-oxy-border bg-white shadow-xl">
                    <div className="mx-auto grid max-w-6xl grid-cols-4 gap-8 px-6 py-8 normal-case text-left">
                      <div>
                        <Link
                          href="/productos"
                          onClick={cerrarMegaInmediato}
                          className="mb-3 block border-b border-oxy-border pb-2 text-xs font-bold uppercase tracking-wider text-oxy-blue"
                        >
                          Todos los Productos
                        </Link>
                        <ul className="space-y-2 text-sm text-oxy-body">
                          {taxonomias.categorias.map((cat) => (
                            <li key={cat.id}>
                              <Link
                                href={`/productos?categoria=${cat.slug}`}
                                onClick={cerrarMegaInmediato}
                                className="block py-0.5 transition hover:text-oxy-blue"
                              >
                                {cat.nombre}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="mb-3 border-b border-oxy-border pb-2 text-xs font-bold uppercase tracking-wider text-oxy-blue">
                          Necesidad de Piel
                        </p>
                        <ul className="space-y-2 text-sm text-oxy-body">
                          {taxonomias.necesidades.map((nec) => (
                            <li key={nec.id}>
                              <Link
                                href={`/productos?necesidad=${nec.slug}`}
                                onClick={cerrarMegaInmediato}
                                className="block py-0.5 transition hover:text-oxy-blue"
                              >
                                {nec.nombre}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="mb-3 border-b border-oxy-border pb-2 text-xs font-bold uppercase tracking-wider text-oxy-blue">
                          Por Línea
                        </p>
                        <ul className="space-y-2 text-sm text-oxy-body">
                          {taxonomias.lineas.map((lin) => (
                            <li key={lin.id}>
                              <Link
                                href={`/productos?linea=${lin.slug}`}
                                onClick={cerrarMegaInmediato}
                                className="block py-0.5 transition hover:text-oxy-blue"
                              >
                                {lin.nombre}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-col justify-between rounded-xl bg-oxy-ice p-5">
                        <div className="space-y-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-oxy-blue">
                            Asesoría en Ecuador
                          </span>
                          <h3 className="text-base font-bold text-oxy-title">
                            ¿Buscas tu rutina ideal?
                          </h3>
                          <p className="text-xs leading-relaxed text-oxy-body">
                            Escríbenos directamente por WhatsApp para recibir orientación según tu tipo
                            de piel y disponibilidad de productos.
                          </p>
                        </div>
                        <a
                          href={whatsappGeneralHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center justify-center gap-2 rounded-[25px] bg-oxy-blue px-5 py-2.5 text-xs font-medium text-white transition hover:bg-oxy-blue-dark"
                        >
                          <MessageCircle className="h-4 w-4 text-whatsapp" />
                          <span>Consultar ahora</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {mostrarQuiz && (
              <Link href="/consulta-piel" className="pb-3.5 pt-2 transition hover:opacity-75">
                Consulta de Piel
              </Link>
            )}

            {mostrarTratamientos && (
              <Link href="/#tratamientos_ec" className="pb-3.5 pt-2 transition hover:opacity-75">
                Tratamientos
              </Link>
            )}

            {mostrarNosotros && (
              <Link href="/nosotros" className="pb-3.5 pt-2 transition hover:opacity-75">
                Nosotros
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Drawer móvil */}
      {drawerMovil && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/45" onClick={() => setDrawerMovil(false)} />
          <div className="relative z-50 flex h-full w-80 max-w-[88vw] flex-col justify-between overflow-y-auto bg-white p-6 shadow-xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-oxy-border pb-4">
                <span className="text-base font-bold text-oxy-blue">OxygenCeuticals Ecuador</span>
                <button
                  type="button"
                  onClick={() => setDrawerMovil(false)}
                  className="rounded-full p-1.5 text-oxy-body hover:bg-oxy-ice"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 text-sm font-medium text-oxy-blue">
                <Link href="/" onClick={() => setDrawerMovil(false)} className="block py-1">
                  INICIO
                </Link>
                <Link
                  href="/productos"
                  onClick={() => setDrawerMovil(false)}
                  className="block py-1"
                >
                  TODOS LOS PRODUCTOS
                </Link>
                <Link
                  href="/productos?destacados=1"
                  onClick={() => setDrawerMovil(false)}
                  className="block py-1"
                >
                  MÁS VENDIDOS
                </Link>
                <Link
                  href="/productos?ofertas=1"
                  onClick={() => setDrawerMovil(false)}
                  className="block py-1"
                >
                  OFERTAS
                </Link>
                {mostrarQuiz && (
                  <Link
                    href="/consulta-piel"
                    onClick={() => setDrawerMovil(false)}
                    className="block py-1"
                  >
                    CONSULTA DE PIEL (QUIZ)
                  </Link>
                )}
                {mostrarTratamientos && (
                  <Link
                    href="/#tratamientos_ec"
                    onClick={() => setDrawerMovil(false)}
                    className="block py-1"
                  >
                    TRATAMIENTOS · OXYGEN ECUADOR
                  </Link>
                )}
                {mostrarNosotros && (
                  <Link
                    href="/nosotros"
                    onClick={() => setDrawerMovil(false)}
                    className="block py-1"
                  >
                    NOSOTROS
                  </Link>
                )}
              </div>

              <div className="border-t border-oxy-border pt-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-oxy-title">
                  Categorías
                </p>
                <div className="flex flex-wrap gap-2">
                  {taxonomias.categorias.map((c) => (
                    <Link
                      key={c.id}
                      href={`/productos?categoria=${c.slug}`}
                      onClick={() => setDrawerMovil(false)}
                      className="rounded-full bg-oxy-ice px-3 py-1 text-xs font-medium text-oxy-blue"
                    >
                      {c.nombre}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <a
              href={whatsappGeneralHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-[25px] bg-oxy-blue px-5 py-3 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>Escribir por WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
