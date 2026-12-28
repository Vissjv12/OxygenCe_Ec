"use client";

import { useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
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

const descripcionAmigablePorClave: Record<string, string> = {
  anuncio_superior: "Franja azul en la parte más alta de tu página.",
  hero: "Imágenes grandes principales al abrir tu página.",
  mas_vendidos: "Muestra automáticamente los productos que marques como destacados.",
  colecciones_piel: "Círculos visuales para que el cliente elija según su tipo de piel.",
  bento_destacados: "Bloques fotográficos grandes para resaltar líneas o campañas.",
  tratamientos_ec:
    "Apartado especial para mostrar tratamientos (fotos, descripción y botón de redirección).",
  nosotros: "Sección de respaldo e historia de OxygenCeuticals.",
};

export function SectionsManager({ secciones }: { secciones: SeccionConElementos[] }) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [abiertaId, setAbiertaId] = useState<string | null>(null);
  const [editandoElemento, setEditandoElemento] = useState<FormularioElementoState | null>(null);
  const [textosEditados, setTextosEditados] = useState<
    Record<string, { titulo: string; subtitulo: string }>
  >({});

  const mostrarAviso = (exito: boolean, texto: string) => {
    setAviso({ tipo: exito ? "ok" : "error", texto });
  };

  const manejarToggle = (sec: SeccionConElementos) => {
    iniciarTransicion(async () => {
      const res = await accionAlternarSeccion(sec.id, !sec.habilitada);
      mostrarAviso(res.exito, res.mensaje);
    });
  };

  const manejarMover = (id: string, dir: "subir" | "bajar") => {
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
      }
    });
  };

  const borrarElemento = (elementoId: string) => {
    if (!window.confirm("¿Seguro que deseas quitar este contenido de la sección?")) return;
    iniciarTransicion(async () => {
      const res = await accionEliminarElementoSeccion(elementoId);
      mostrarAviso(res.exito, res.mensaje);
    });
  };

  return (
    <div className="space-y-4">
      {aviso && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            aviso.tipo === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {aviso.tipo === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{aviso.texto}</span>
        </div>
      )}

      <div className="space-y-3">
        {secciones.map((sec, idx) => {
          const abierta = abiertaId === sec.id;
          const textos = textosEditados[sec.id] ?? {
            titulo: sec.titulo,
            subtitulo: sec.subtitulo ?? "",
          };
          const permiteElementos = sec.tipoModulo !== "anuncio" && sec.tipoModulo !== "catalogo";

          return (
            <div
              key={sec.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-oxy-title">{sec.titulo}</h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        sec.habilitada
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {sec.habilitada ? (
                        <>
                          <Eye className="h-3 w-3" /> Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" /> Oculta
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-oxy-body">
                    {descripcionAmigablePorClave[sec.clave] ??
                      "Bloque configurable de tu página web."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Ordenar */}
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                    <button
                      type="button"
                      disabled={pendiente || idx === 0}
                      onClick={() => manejarMover(sec.id, "subir")}
                      className="cursor-pointer rounded-lg p-1.5 text-oxy-body hover:bg-white hover:text-oxy-blue disabled:cursor-not-allowed disabled:opacity-35"
                      title="Subir sección"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={pendiente || idx === secciones.length - 1}
                      onClick={() => manejarMover(sec.id, "bajar")}
                      className="cursor-pointer rounded-lg p-1.5 text-oxy-body hover:bg-white hover:text-oxy-blue disabled:cursor-not-allowed disabled:opacity-35"
                      title="Bajar sección"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Interruptor Mostrar / Ocultar */}
                  <button
                    type="button"
                    disabled={pendiente}
                    onClick={() => manejarToggle(sec)}
                    className={`cursor-pointer rounded-[25px] px-4 py-2 text-xs font-semibold transition ${
                      sec.habilitada
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                    }`}
                  >
                    {sec.habilitada ? "Ocultar" : "Mostrar"}
                  </button>

                  {/* Expandir edición */}
                  <button
                    type="button"
                    onClick={() => setAbiertaId(abierta ? null : sec.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-oxy-blue hover:bg-oxy-ice"
                  >
                    <span>Personalizar</span>
                    {abierta ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Panel desplegable de personalización */}
              {abierta && (
                <div className="space-y-6 border-t border-slate-100 bg-slate-50/70 p-5">
                  {/* Textos principales de la sección */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-oxy-title">
                        Título visible de esta sección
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
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-oxy-title">
                        Subtítulo corto (opcional)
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
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={pendiente}
                    onClick={() => manejarGuardarTextos(sec)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[25px] bg-oxy-blue px-5 py-2 text-xs font-semibold text-white hover:bg-oxy-blue-dark disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Guardar título y subtítulo</span>
                  </button>

                  {/* Tarjetas / Elementos internos (ej. Tratamientos -> fotos, descripción y botón) */}
                  {permiteElementos && (
                    <div className="space-y-4 border-t border-slate-200 pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-oxy-title">
                            Contenido de esta sección ({sec.elementos.length})
                          </h3>
                          <p className="text-xs text-oxy-body">
                            Agrega fotos, descripción y un botón de redirección (WhatsApp o enlace).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => abrirNuevoElemento(sec.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[25px] border border-oxy-blue bg-white px-4 py-2 text-xs font-semibold text-oxy-blue hover:bg-oxy-blue hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Agregar contenido</span>
                        </button>
                      </div>

                      {sec.elementos.length > 0 && (
                        <div className="grid gap-3 md:grid-cols-2">
                          {sec.elementos.map((el) => (
                            <div
                              key={el.id}
                              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                            >
                              <div className="space-y-1">
                                <p className="text-sm font-bold text-oxy-title">{el.titulo}</p>
                                {el.descripcion && (
                                  <p className="line-clamp-2 text-xs text-oxy-body">
                                    {el.descripcion}
                                  </p>
                                )}
                                <p className="text-[11px] font-medium text-oxy-blue">
                                  Fotos: {el.imagenesJson.length} · Botón:{" "}
                                  {el.textoBoton || "Sin botón"}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => abrirEditarElemento(el)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-oxy-title hover:bg-oxy-ice"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  <span>Editar</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={pendiente}
                                  onClick={() => borrarElemento(el.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Quitar</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Formulario de edición/creación de elemento */}
                      {editandoElemento && editandoElemento.seccionId === sec.id && (
                        <div className="space-y-4 rounded-2xl border-2 border-oxy-blue/30 bg-white p-5">
                          <h4 className="text-sm font-bold text-oxy-blue">
                            {editandoElemento.id ? "Editar contenido" : "Nuevo contenido"}
                          </h4>

                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-oxy-title">
                                Título
                              </label>
                              <input
                                type="text"
                                value={editandoElemento.titulo}
                                onChange={(e) =>
                                  setEditandoElemento({
                                    ...editandoElemento,
                                    titulo: e.target.value,
                                  })
                                }
                                placeholder="Ej. Terapia de Oxígeno Facial"
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-oxy-title">
                                Etiqueta corta (opcional)
                              </label>
                              <input
                                type="text"
                                value={editandoElemento.subtitulo}
                                onChange={(e) =>
                                  setEditandoElemento({
                                    ...editandoElemento,
                                    subtitulo: e.target.value,
                                  })
                                }
                                placeholder="Ej. Oxygen Ecuador"
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="block text-xs font-semibold text-oxy-title">
                              Descripción
                            </label>
                            <textarea
                              rows={3}
                              value={editandoElemento.descripcion}
                              onChange={(e) =>
                                setEditandoElemento({
                                  ...editandoElemento,
                                  descripcion: e.target.value,
                                })
                              }
                              placeholder="Explica en qué consiste este tratamiento o banner..."
                              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-oxy-title">
                              Fotos
                            </label>
                            <ImageUploaderField
                              carpeta={sec.clave === "tratamientos_ec" ? "tratamientos" : "secciones"}
                              imagenes={editandoElemento.imagenesJson}
                              onChange={(imagenesJson) =>
                                setEditandoElemento({ ...editandoElemento, imagenesJson })
                              }
                            />
                          </div>

                          <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-oxy-title">
                                Texto del botón
                              </label>
                              <input
                                type="text"
                                value={editandoElemento.textoBoton}
                                onChange={(e) =>
                                  setEditandoElemento({
                                    ...editandoElemento,
                                    textoBoton: e.target.value,
                                  })
                                }
                                placeholder="Ej. Agendar por WhatsApp"
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-oxy-title">
                                ¿A dónde lleva el botón?
                              </label>
                              <select
                                value={editandoElemento.tipoRedireccion}
                                onChange={(e) =>
                                  setEditandoElemento({
                                    ...editandoElemento,
                                    tipoRedireccion: e.target.value as TipoRedireccion,
                                  })
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                              >
                                <option value="whatsapp">Abrir mi WhatsApp</option>
                                <option value="url_externa">Enlace externo (https://...)</option>
                                <option value="ruta_interna">Otra parte de mi página (/productos)</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-semibold text-oxy-title">
                                {editandoElemento.tipoRedireccion === "whatsapp"
                                  ? "Mensaje para WhatsApp"
                                  : "Dirección de destino"}
                              </label>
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
                                    ? "Hola, quiero información sobre este tratamiento"
                                    : editandoElemento.tipoRedireccion === "url_externa"
                                      ? "https://..."
                                      : "/productos"
                                }
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={pendiente}
                              onClick={guardarElementoActual}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[25px] bg-oxy-blue px-5 py-2 text-xs font-semibold text-white hover:bg-oxy-blue-dark disabled:opacity-60"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Guardar contenido</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditandoElemento(null)}
                              className="cursor-pointer px-4 py-2 text-xs font-semibold text-oxy-body hover:text-oxy-title"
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
  );
}
