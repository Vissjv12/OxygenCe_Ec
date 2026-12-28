"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Trash2, Upload } from "lucide-react";
import type { ImagenElementoJson } from "@/core/db/schema";

interface ImageUploaderFieldProps {
  carpeta: "productos" | "secciones" | "tratamientos" | "marca";
  imagenes: ImagenElementoJson[];
  onChange: (nuevas: ImagenElementoJson[]) => void;
  maxImagenes?: number;
}

const MIME_PERMITIDOS = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploaderField({
  carpeta,
  imagenes,
  onChange,
  maxImagenes = 6,
}: ImageUploaderFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const [urlManual, setUrlManual] = useState("");

  const subirArchivo = async (archivo: File) => {
    if (!MIME_PERMITIDOS.has(archivo.type)) {
      setError("Solo se permiten fotos en formato JPG, PNG, WebP o AVIF.");
      return;
    }
    if (archivo.size > MAX_BYTES) {
      setError("Cada foto debe pesar máximo 5 MB.");
      return;
    }

    setError("");
    setSubiendo(true);
    try {
      const resFirma = await fetch("/api/admin/media-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ carpeta }),
      });

      const datosFirma = await resFirma.json();
      if (!resFirma.ok) {
        throw new Error(datosFirma.error ?? "No se pudo iniciar la subida de fotos.");
      }

      const formData = new FormData();
      formData.append("file", archivo);
      formData.append("api_key", datosFirma.apiKey);
      formData.append("timestamp", String(datosFirma.timestamp));
      formData.append("signature", datosFirma.firma);
      formData.append("folder", datosFirma.carpeta);
      formData.append("allowed_formats", datosFirma.formatosPermitidos.join(","));

      const resCld = await fetch(
        `https://api.cloudinary.com/v1_1/${datosFirma.cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const resultado = await resCld.json();
      if (!resCld.ok || !resultado.secure_url) {
        throw new Error(resultado.error?.message ?? "No se pudo subir la foto.");
      }

      const nueva: ImagenElementoJson = {
        url: resultado.secure_url,
        publicIdNube: resultado.public_id,
        textoAlternativo: archivo.name.replace(/\.[^.]+$/, ""),
        ordenVisual: imagenes.length,
      };
      onChange([...imagenes, nueva]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un problema subiendo la foto.");
    } finally {
      setSubiendo(false);
    }
  };

  const agregarPorUrl = () => {
    const limpia = urlManual.trim();
    if (!limpia.startsWith("https://")) {
      setError("El enlace de la foto debe comenzar con https://");
      return;
    }
    setError("");
    onChange([
      ...imagenes,
      {
        url: limpia,
        ordenVisual: imagenes.length,
      },
    ]);
    setUrlManual("");
  };

  const eliminar = (indice: number) => {
    const restantes = imagenes
      .filter((_, i) => i !== indice)
      .map((img, i) => ({ ...img, ordenVisual: i }));
    onChange(restantes);
  };

  const mover = (indice: number, delta: -1 | 1) => {
    const destino = indice + delta;
    if (destino < 0 || destino >= imagenes.length) return;
    const copia = [...imagenes];
    const [item] = copia.splice(indice, 1);
    if (!item) return;
    copia.splice(destino, 0, item);
    onChange(copia.map((img, i) => ({ ...img, ordenVisual: i })));
  };

  return (
    <div className="space-y-3">
      {imagenes.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imagenes.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-oxy-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.textoAlternativo ?? `Foto ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-oxy-blue px-2 py-0.5 text-[11px] font-semibold text-white">
                  Portada
                </span>
              )}
              {idx === 1 && (
                <span className="absolute left-2 top-2 rounded-full bg-slate-800/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                  2ª (Hover)
                </span>
              )}
              <div className="absolute bottom-2 left-2 flex items-center gap-1">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => mover(idx, -1)}
                    className="cursor-pointer rounded-full bg-white/90 p-1 text-oxy-title shadow-xs hover:bg-oxy-blue hover:text-white"
                    title="Mover a la izquierda"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                {idx < imagenes.length - 1 && (
                  <button
                    type="button"
                    onClick={() => mover(idx, 1)}
                    className="cursor-pointer rounded-full bg-white/90 p-1 text-oxy-title shadow-xs hover:bg-oxy-blue hover:text-white"
                    title="Mover a la derecha"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => eliminar(idx)}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 shadow-xs transition hover:bg-red-600 hover:text-white cursor-pointer"
                title="Quitar foto"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {imagenes.length < maxImagenes && (
        <div className="space-y-2.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              if (archivo) void subirArchivo(archivo);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            disabled={subiendo}
            onClick={() => inputRef.current?.click()}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-oxy-blue hover:bg-oxy-ice disabled:opacity-60"
          >
            {subiendo ? (
              <Upload className="h-5 w-5 animate-bounce text-oxy-blue" />
            ) : (
              <ImagePlus className="h-5 w-5 text-oxy-blue" />
            )}
            <span className="text-xs font-semibold text-oxy-title">
              {subiendo ? "Subiendo foto..." : "Haz clic para subir una foto desde tu equipo"}
            </span>
            <span className="text-[11px] text-oxy-body">JPG, PNG, WebP o AVIF · Máximo 5 MB</span>
          </button>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
              <input
                type="url"
                value={urlManual}
                onChange={(e) => setUrlManual(e.target.value)}
                placeholder="O pega el enlace directo de una foto (https://...)"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-oxy-title outline-none focus:border-oxy-blue"
              />
            </div>
            <button
              type="button"
              onClick={agregarPorUrl}
              className="cursor-pointer rounded-xl border border-oxy-blue px-3.5 py-2 text-xs font-semibold text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
            >
              Agregar
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
