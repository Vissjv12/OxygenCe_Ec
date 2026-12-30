"use client";

import { useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pencil,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import type { ImagenElementoJson } from "@/core/db/schema";
import { ImageUploaderField } from "@/core/media/ImageUploaderField";
import type { ElementoSeccion, SeccionConElementos, TipoRedireccion } from "../domain/entities";
import {
  accionAlternarSeccion,
  accionEliminarElementoSeccion,
  accionGuardarElementoSeccion,
  accionGuardarTextosSeccion,
  accionMoverSeccion,
} from "./actions";

interface FormularioElementoState {
  id?: string;
  seccionId: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  imagenesJson: ImagenElementoJson[];
  textoBoton: string;
  tipoRedireccion: TipoRedireccion;
  urlDestino: string;
  activo: boolean;
}

const explicacionPorClave: Record<string, { titulo: string; texto: string }> = {
  anuncio_superior: {
    titulo: "Barra superior de anuncios",
    texto:
      "Muestra una franja azul elegante arriba del logo para destacar envíos a todo el Ecuador o promociones actuales.",
  },
  hero: {
    titulo: "Portada principal (Carrusel)",
    texto:
      "Es lo primero que ven tus clientes al entrar. Puedes dejar los diseños base o subir tus propios banners con botón.",
  },
  mas_vendidos: {
    titulo: "Carrusel de Más Vendidos",
    texto:
      "Muestra automáticamente los productos que marques con la estrella 'Más vendido' dentro de Mis Productos.",
  },
  colecciones_piel: {
    titulo: "Colecciones por Tipo de Piel",
    texto:
      "Cuatro círculos visuales para que tus clientes filtren de inmediato por Piel Seca, Madura, Sensible o Post-Procedimiento.",
  },
  bento_destacados: {
    titulo: "Destacados Visuales (Bloques grandes)",
    texto:
      "Cuadrícula editorial estilo OxygenCeuticals para guiar hacia las líneas principales y contacto directo en Ecuador.",
  },
  tratamientos_ec: {
    titulo: "Tratamientos — Oxygen Ecuador",
    texto:
      "Activa un apartado dedicado a tus tratamientos con galería de fotos, descripción clara y botón hacia WhatsApp o enlace externo.",
  },
  quiz_piel: {
    titulo: "Quiz de Consulta de Piel",
    texto:
      "Cuestionario interactivo de 6 pasos que recomienda productos reales de tu catálogo según edad, necesidad de piel, clima e ingredientes.",
  },
  nosotros: {
    titulo: "Sección Nosotros",
    texto:
      "Bloque de respaldo clínico que explica el origen coreano de la marca y refuerza la confianza del comprador ecuatoriano.",
  },
};

export function SectionsManager({ secciones: seccionesIniciales }: { secciones: SeccionConElementos[] }) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [secciones, setSecciones] = useState<SeccionConElementos[]>(seccionesIniciales);
  const [enfocadaId, setEnfocadaId] = useState<string>(seccionesIniciales[0]?.id ?? "");
  const [abiertaId, setAbiertaId] = useState<string | null>(null);
  const [editandoElemento, setEditandoElemento] = useState<FormularioElementoState | null>(null);
  const [textosEditados, setTextosEditados] = useState<
    Record<string, { titulo: string; subtitulo: string }>
  >({});

  const seccionEnfocada =
    secciones.find((s) => s.id === enfocadaId) ?? secciones[0] ?? null;

  const activasCount = secciones.filter((s) => s.habilitada).length;

  const mostrarAviso = (exito: boolean, texto: string) => {
    setAviso({ tipo: exito ? "ok" : "error", texto });
  };

  const manejarToggle = (sec: SeccionConElementos) => {
    const nuevoEstado = !sec.habilitada;
    setEnfocadaId(sec.id);
    // Actualización optimista para que la vista previa reaccione al instante
    setSecciones((prev) =>
      prev.map((item) => (item.id === sec.id ? { ...item, habilitada: nuevoEstado } : item))
    );

    iniciarTransicion(async () => {
      const res = await accionAlternarSeccion(sec.id, nuevoEstado);
      mostrarAviso(res.exito, res.mensaje);
      if (!res.exito) {
        setSecciones((prev) =>
          prev.map((item) => (item.id === sec.id ? { ...item, habilitada: sec.habilitada } : item))
        );
      }
    });
  };

  const manejarMover = (id: string, dir: "subir" | "bajar") => {
    setEnfocadaId(id);
    setSecciones((prev) => {
      const copia = [...prev];
      const idx = copia.findIndex((s) => s.id === id);
      const vecino = dir === "subir" ? idx - 1 : idx + 1;
      if (idx === -1 || vecino < 0 || vecino >= copia.length) return prev;
      const actualItem = copia[idx];
      const vecinoItem = copia[vecino];
      if (!actualItem || !vecinoItem) return prev;
      copia[idx] = vecinoItem;
      copia[vecino] = actualItem;
      return copia;
    });

    iniciarTransicion(async () => {
      const res = await accionMoverSeccion(id, dir);
      mostrarAviso(res.exito, res.mensaje);
    });
  };

  const manejarGuardarTextos = (sec: SeccionConElementos) => {
    const valores = textosEditados[sec.id] ?? {
      titulo: sec.titulo,
      subtitulo: sec.subtitulo ?? "",
    };
    setSecciones((prev) =>
      prev.map((item) =>
        item.id === sec.id
          ? { ...item, titulo: valores.titulo, subtitulo: valores.subtitulo || null }
          : item
      )
    );
    iniciarTransicion(async () => {
      const res = await accionGuardarTextosSeccion({
        id: sec.id,
        titulo: valores.titulo,
        subtitulo: valores.subtitulo,
      });
      mostrarAviso(res.exito, res.mensaje);
    });
  };

  const abrirNuevoElemento = (seccionId: string) => {
    setEditandoElemento({
      seccionId,
      titulo: "",
      subtitulo: "",
      descripcion: "",
      imagenesJson: [],
      textoBoton: "Consultar por WhatsApp",
      tipoRedireccion: "whatsapp",
      urlDestino: "",
      activo: true,
    });
  };

  const abrirEditarElemento = (el: ElementoSeccion) => {
    setEditandoElemento({
      id: el.id,
      seccionId: el.seccionId,
      titulo: el.titulo,
      subtitulo: el.subtitulo ?? "",
      descripcion: el.descripcion ?? "",
      imagenesJson: el.imagenesJson ?? [],
      textoBoton: el.textoBoton ?? "",
      tipoRedireccion: el.tipoRedireccion,
      urlDestino: el.urlDestino ?? "",
      activo: el.activo,
    });
  };

  const guardarElementoActual = () => {
    if (!editandoElemento) return;
    iniciarTransicion(async () => {
      const res = await accionGuardarElementoSeccion(editandoElemento);
      mostrarAviso(res.exito, res.mensaje);
      if (res.exito) {
        setEditandoElemento(null);
        window.location.reload();
      }
    });
  };

  const borrarElemento = (elementoId: string) => {
    if (!window.confirm("¿Seguro que deseas quitar este contenido de la sección?")) return;
    iniciarTransicion(async () => {
      const res = await accionEliminarElementoSeccion(elementoId);
      mostrarAviso(res.exito, res.mensaje);
      if (res.exito) {
        setSecciones((prev) =>
          prev.map((sec) => ({
            ...sec,
            elementos: sec.elementos.filter((e) => e.id !== elementoId),
          }))
        );
      }
    });
  };

  const infoActiva = seccionEnfocada
    ? (explicacionPorClave[seccionEnfocada.clave] ?? {
        titulo: seccionEnfocada.titulo,
        texto: "Bloque configurable de tu página web.",
      })
    : null;

  return (
    <div className="space-y-4">
      {aviso && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            aviso.tipo === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {aviso.tipo === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{aviso.texto}</span>
        </div>
      )}

      {/* Split-Screen Dinámico (Izquierda: listado limpio de opciones | Derecha: explicación + vista previa viva) */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* COLUMNA IZQUIERDA: Lista limpia de secciones */}
        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 bg-stone-50/90 px-5 py-3.5">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-oxy-blue">
                Bloques de tu Portada y Menú
              </span>
              <span className="text-xs text-oxy-body">
                Toca o pasa el cursor para previsualizar
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {secciones.map((sec, idx) => {
                const enfocada = seccionEnfocada?.id === sec.id;
                const abierta = abiertaId === sec.id;
                const textos = textosEditados[sec.id] ?? {
                  titulo: sec.titulo,
                  subtitulo: sec.subtitulo ?? "",
                };
                const permiteElementos =
                  sec.tipoModulo !== "anuncio" && sec.tipoModulo !== "catalogo";

                return (
                  <div
                    key={sec.id}
                    onMouseEnter={() => setEnfocadaId(sec.id)}
                    onClick={() => setEnfocadaId(sec.id)}
                    className={`border-l-3 transition-colors ${
                      enfocada
                        ? "border-l-oxy-blue bg-oxy-ice/45"
                        : "border-l-transparent bg-white hover:bg-slate-50/70"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-base font-semibold ${
                            enfocada ? "text-oxy-blue" : "text-oxy-title"
                          }`}
                        >
                          {sec.titulo}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Selector segmentado estilo menú de opciones < Oculta | Visible > */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarToggle(sec);
                            }}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white hover:text-oxy-blue"
                            aria-label={`Alternar ${sec.titulo}`}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarToggle(sec);
                            }}
                            className="w-24 cursor-pointer text-center"
                          >
                            <span
                              className={`block text-xs font-bold tracking-wide ${
                                sec.habilitada ? "text-emerald-600" : "text-slate-400"
                              }`}
                            >
                              {sec.habilitada ? "Visible" : "Oculta"}
                            </span>
                            <div className="mt-1 flex justify-center gap-1">
                              <span
                                className={`h-1.5 w-7 rounded-full transition-colors ${
                                  !sec.habilitada ? "bg-slate-400" : "bg-slate-200"
                                }`}
                              />
                              <span
                                className={`h-1.5 w-7 rounded-full transition-colors ${
                                  sec.habilitada ? "bg-emerald-500" : "bg-slate-200"
                                }`}
                              />
                            </div>
                          </button>

                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarToggle(sec);
                            }}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white hover:text-oxy-blue"
                            aria-label={`Alternar ${sec.titulo}`}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Orden Subir/Bajar */}
                        <div className="flex items-center gap-0.5 border-l border-slate-200 pl-2">
                          <button
                            type="button"
                            disabled={pendiente || idx === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarMover(sec.id, "subir");
                            }}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white hover:text-oxy-blue disabled:opacity-30"
                            title="Subir posición"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={pendiente || idx === secciones.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarMover(sec.id, "bajar");
                            }}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white hover:text-oxy-blue disabled:opacity-30"
                            title="Bajar posición"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Botón Personalizar contenido */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAbiertaId(abierta ? null : sec.id);
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            abierta
                              ? "bg-oxy-blue text-white"
                              : "border border-slate-200 bg-white text-oxy-title hover:border-oxy-blue hover:text-oxy-blue"
                          }`}
                        >
                          <SlidersHorizontal className="h-3 w-3" />
                          <span>Editar</span>
                        </button>
                      </div>
                    </div>

                    {/* Panel desplegable de edición de textos y elementos */}
                    {abierta && (
                      <div className="space-y-5 border-t border-slate-200/70 bg-white px-5 py-5">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <label className="block text-xs font-semibold text-oxy-title">
                              Título visible
                            </label>
                            <input
                              type="text"
                              value={textos.titulo}
                              onChange={(e) =>
                                setTextosEditados((prev) => ({
                                  ...prev,
                                  [sec.id]: { ...textos, titulo: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-xs font-semibold text-oxy-title">
                              Subtítulo (opcional)
                            </label>
                            <input
                              type="text"
                              value={textos.subtitulo}
                              onChange={(e) =>
                                setTextosEditados((prev) => ({
                                  ...prev,
                                  [sec.id]: { ...textos, subtitulo: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={pendiente}
                          onClick={() => manejarGuardarTextos(sec)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-oxy-blue px-4 py-1.5 text-xs font-semibold text-white hover:bg-oxy-blue-dark disabled:opacity-60"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Guardar textos</span>
                        </button>

                        {permiteElementos && (
                          <div className="space-y-3 border-t border-slate-100 pt-4">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-oxy-title">
                                Contenidos / Tarjetas ({sec.elementos.length})
                              </p>
                              <button
                                type="button"
                                onClick={() => abrirNuevoElemento(sec.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-oxy-blue px-3 py-1 text-[11px] font-semibold text-oxy-blue hover:bg-oxy-blue hover:text-white"
                              >
                                <Plus className="h-3 w-3" />
                                <span>Agregar</span>
                              </button>
                            </div>

                            {sec.elementos.map((el) => (
                              <div
                                key={el.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-oxy-title">
                                    {el.titulo}
                                  </p>
                                  <p className="text-[11px] text-oxy-body">
                                    {el.imagenesJson.length} foto(s) · Botón:{" "}
                                    {el.textoBoton || "Ninguno"}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => abrirEditarElemento(el)}
                                    className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-oxy-title hover:border-oxy-blue hover:text-oxy-blue"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={pendiente}
                                    onClick={() => borrarElemento(el.id)}
                                    className="cursor-pointer rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}

                            {editandoElemento && editandoElemento.seccionId === sec.id && (
                              <div className="space-y-3 rounded-xl border-2 border-oxy-blue/30 bg-oxy-ice/30 p-4">
                                <p className="text-xs font-bold text-oxy-blue">
                                  {editandoElemento.id ? "Editar tarjeta" : "Nueva tarjeta"}
                                </p>
                                <div className="grid gap-3 sm:grid-cols-2">
                                  <input
                                    type="text"
                                    value={editandoElemento.titulo}
                                    onChange={(e) =>
                                      setEditandoElemento({
                                        ...editandoElemento,
                                        titulo: e.target.value,
                                      })
                                    }
                                    placeholder="Título (ej. Terapia de Oxígeno Facial)"
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                                  />
                                  <input
                                    type="text"
                                    value={editandoElemento.subtitulo}
                                    onChange={(e) =>
                                      setEditandoElemento({
                                        ...editandoElemento,
                                        subtitulo: e.target.value,
                                      })
                                    }
                                    placeholder="Etiqueta (ej. Oxygen Ecuador)"
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                                  />
                                </div>
                                <textarea
                                  rows={2}
                                  value={editandoElemento.descripcion}
                                  onChange={(e) =>
                                    setEditandoElemento({
                                      ...editandoElemento,
                                      descripcion: e.target.value,
                                    })
                                  }
                                  placeholder="Descripción clara para el cliente..."
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                                />
                                <ImageUploaderField
                                  carpeta={
                                    sec.clave === "tratamientos_ec" ? "tratamientos" : "secciones"
                                  }
                                  imagenes={editandoElemento.imagenesJson}
                                  onChange={(imagenesJson) =>
                                    setEditandoElemento({ ...editandoElemento, imagenesJson })
                                  }
                                />
                                <div className="grid gap-2.5 sm:grid-cols-3">
                                  <input
                                    type="text"
                                    value={editandoElemento.textoBoton}
                                    onChange={(e) =>
                                      setEditandoElemento({
                                        ...editandoElemento,
                                        textoBoton: e.target.value,
                                      })
                                    }
                                    placeholder="Texto del botón"
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title"
                                  />
                                  <select
                                    value={editandoElemento.tipoRedireccion}
                                    onChange={(e) =>
                                      setEditandoElemento({
                                        ...editandoElemento,
                                        tipoRedireccion: e.target.value as TipoRedireccion,
                                      })
                                    }
                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-oxy-title"
                                  >
                                    <option value="whatsapp">Abrir mi WhatsApp</option>
                                    <option value="url_externa">Enlace externo (https://)</option>
                                    <option value="ruta_interna">Sección interna (/productos)</option>
                                  </select>
                                  <input
                                    type="text"
                                    value={editandoElemento.urlDestino}
                                    onChange={(e) =>
                                      setEditandoElemento({
                                        ...editandoElemento,
                                        urlDestino: e.target.value,
                                      })
                                    }
                                    placeholder={
                                      editandoElemento.tipoRedireccion === "whatsapp"
                                        ? "Mensaje automático"
                                        : "Destino"
                                    }
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={pendiente}
                                    onClick={guardarElementoActual}
                                    className="cursor-pointer rounded-full bg-oxy-blue px-4 py-1.5 text-xs font-semibold text-white hover:bg-oxy-blue-dark"
                                  >
                                    Guardar contenido
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditandoElemento(null)}
                                    className="cursor-pointer px-3 py-1.5 text-xs text-oxy-body hover:text-oxy-title"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA (STICKY): Explicación dinámica + Vista previa en vivo de la página */}
        <div className="space-y-4 lg:sticky lg:top-8 lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
            {/* 1. Qué hace la opción enfocada */}
            <div className="min-h-[72px] space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700">
                {infoActiva?.titulo ?? "Vista Previa"}
              </p>
              <p className="text-sm leading-relaxed text-oxy-body">
                {infoActiva?.texto}
              </p>
            </div>

            {/* 2. Miniatura en vivo de la página OxygenCeuticals Ecuador */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3 py-1.5">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                </div>
                <span className="text-[10px] font-medium text-slate-500">
                  Así se verá tu página en vivo
                </span>
                <span className="w-6" />
              </div>

              <div className="max-h-[360px] overflow-y-auto bg-white">
                {/* Barra superior si está activa */}
                {secciones.find((s) => s.clave === "anuncio_superior")?.habilitada && (
                  <div
                    className={`bg-oxy-blue px-2 py-1 text-center text-[9px] text-white transition ${
                      seccionEnfocada?.clave === "anuncio_superior"
                        ? "ring-2 ring-inset ring-amber-300"
                        : ""
                    }`}
                  >
                    Envíos a todo el Ecuador · Asesoría por WhatsApp
                  </div>
                )}

                {/* Encabezado miniatura */}
                <div className="border-b border-slate-100 px-3 py-2 text-center">
                  <p className="text-[11px] font-bold text-oxy-blue">OxygenCeuticals</p>
                  <div className="mt-1 flex justify-center gap-2.5 text-[8px] font-semibold uppercase text-oxy-blue/80">
                    <span>Inicio</span>
                    <span>Productos</span>
                    {secciones.find((s) => s.clave === "tratamientos_ec")?.habilitada && (
                      <span className="rounded bg-oxy-ice px-1 text-oxy-blue">Tratamientos</span>
                    )}
                    {secciones.find((s) => s.clave === "nosotros")?.habilitada && (
                      <span>Nosotros</span>
                    )}
                  </div>
                </div>

                {/* Bloques activos en su orden real */}
                <div className="divide-y divide-slate-100">
                  {secciones
                    .filter((s) => s.clave !== "anuncio_superior" && s.habilitada)
                    .map((sec) => {
                      const resaltada = seccionEnfocada?.id === sec.id;
                      const claseResalte = resaltada
                        ? "ring-2 ring-inset ring-oxy-blue bg-oxy-ice/70"
                        : "";

                      if (sec.clave === "hero") {
                        return (
                          <div
                            key={sec.id}
                            className={`bg-gradient-to-r from-[#e5f1fa] to-[#f0f9ff] p-4 ${claseResalte}`}
                          >
                            <p className="text-[8px] font-bold uppercase text-oxy-blue">Portada</p>
                            <p className="mt-0.5 text-xs font-bold text-oxy-title">
                              Hidrata y revitaliza tu piel con oxígeno
                            </p>
                            <span className="mt-2 inline-block rounded-full bg-oxy-blue px-2.5 py-0.5 text-[8px] text-white">
                              Explorar Catálogo
                            </span>
                          </div>
                        );
                      }

                      if (sec.clave === "mas_vendidos") {
                        return (
                          <div key={sec.id} className={`p-3 ${claseResalte}`}>
                            <p className="mb-2 text-[9px] font-bold uppercase text-oxy-title">
                              {sec.titulo}
                            </p>
                            <div className="grid grid-cols-4 gap-1.5">
                              {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="space-y-1">
                                  <div className="aspect-square rounded bg-oxy-surface" />
                                  <div className="h-1.5 w-3/4 rounded bg-slate-200" />
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      if (sec.clave === "colecciones_piel") {
                        return (
                          <div key={sec.id} className={`bg-oxy-ice/50 p-3 text-center ${claseResalte}`}>
                            <p className="mb-2 text-[9px] font-bold uppercase text-oxy-title">
                              {sec.titulo}
                            </p>
                            <div className="flex justify-center gap-3">
                              {[1, 2, 3, 4].map((n) => (
                                <div
                                  key={n}
                                  className="h-7 w-7 rounded-full border-2 border-white bg-oxy-blue/15"
                                />
                              ))}
                            </div>
                          </div>
                        );
                      }

                      if (sec.clave === "tratamientos_ec") {
                        const primerEl = sec.elementos[0];
                        return (
                          <div key={sec.id} className={`bg-oxy-ice/60 p-3 ${claseResalte}`}>
                            <p className="text-[8px] font-bold uppercase text-oxy-blue">
                              Oxygen Ecuador
                            </p>
                            <p className="text-[10px] font-bold text-oxy-title">{sec.titulo}</p>
                            <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
                              <div className="h-10 w-12 shrink-0 rounded bg-oxy-blue/15" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[9px] font-bold text-oxy-title">
                                  {primerEl?.titulo ?? "Terapia de Oxígeno Facial"}
                                </p>
                                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-oxy-blue px-2 py-0.5 text-[7px] text-white">
                                  <MessageCircle className="h-2 w-2 text-whatsapp" />
                                  {primerEl?.textoBoton ?? "Consultar"}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={sec.id} className={`p-3 ${claseResalte}`}>
                          <p className="text-[9px] font-bold uppercase text-oxy-title">
                            {sec.titulo}
                          </p>
                          <div className="mt-1.5 h-8 rounded bg-oxy-blue/15" />
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* 3. Barra visual de partes activas (estilo indicador limpio) */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-oxy-title">Partes visibles en tu portada</span>
                <span className="font-bold text-oxy-blue">
                  {activasCount} de {secciones.length}
                </span>
              </div>
              <div className="flex gap-1">
                {secciones.map((s) => (
                  <span
                    key={s.id}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      s.habilitada ? "bg-oxy-blue" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
