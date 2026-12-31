import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ejecutarTransaccionAcid } from "@/core/db";
import { almacenamientoCloudinary } from "@/core/media/cloudinary-storage";
import { registradorAuditoria } from "@/core/security/audit-logger";
import { obtenerContextoPeticion } from "@/core/security/client-ip";
import { esRutaInternaSegura, esUrlExternaSegura } from "@/core/security/safe-url";
import { generarSlug } from "@/core/utils/slug";
import { requerirSesionAdmin } from "@/modules/auth/application/session-service";
import type {
  DatosGuardarProducto,
  ProductoAdminListado,
  ProductoDetalleCompleto,
  TaxonomiasCatalogo,
} from "../domain/entities";
import type { BanderaProducto, CambiosLoteProducto } from "../domain/repositories";
import { repositorioCatalogo } from "../infrastructure/drizzle-catalog-repository";

const precioCadenaSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(",", "."))
  .refine((v) => /^\d+(\.\d{1,2})?$/.test(v) && Number(v) >= 0, {
    message: "Ingresa un precio válido en dólares (ejemplo: 45.00)",
  })
  .transform((v) => Number(v).toFixed(2));

const esquemaProducto = z
  .object({
    id: z.string().uuid().optional(),
    sku: z.string().trim().max(80).optional().nullable(),
    nombre: z.string().trim().min(2, "Escribe el nombre del producto").max(180),
    resumenCorto: z.string().trim().max(400).optional().nullable(),
    detalles: z.string().trim().max(4000).optional().nullable(),
    beneficios: z.string().trim().max(4000).optional().nullable(),
    modoUso: z.string().trim().max(4000).optional().nullable(),
    ingredientesClave: z.string().trim().max(4000).optional().nullable(),
    ingredientesCompletos: z.string().trim().max(6000).optional().nullable(),
    precioBaseUsd: precioCadenaSchema,
    precioOfertaUsd: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v.replace(",", ".") : null))
      .refine((v) => v === null || (/^\d+(\.\d{1,2})?$/.test(v) && Number(v) >= 0), {
        message: "El precio de oferta no es válido",
      })
      .transform((v) => (v === null ? null : Number(v).toFixed(2))),
    mostrarPrecio: z.boolean().default(true),
    estadoStock: z.enum(["disponible", "pocas_unidades", "agotado"]).default("disponible"),
    esDestacado: z.boolean().default(false),
    esOferta: z.boolean().default(false),
    activo: z.boolean().default(true),
    categoriaId: z.string().uuid("Selecciona una categoría"),
    lineaId: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v && v.trim().length > 0 ? v : null))
      .refine((v) => v === null || z.string().uuid().safeParse(v).success, {
        message: "Línea seleccionada inválida",
      }),
    imagenes: z
      .array(
        z.object({
          url: z
            .string()
            .trim()
            .refine((v) => esUrlExternaSegura(v) || esRutaInternaSegura(v), {
              message: "Todas las fotos deben usar enlaces seguros https:// o rutas internas válidas",
            }),
          publicIdNube: z.string().optional().nullable(),
          textoAlternativo: z.string().max(200).optional().nullable(),
          ordenVisual: z.number().int().min(0),
          esPrincipal: z.boolean(),
        })
      )
      .max(10, "Puedes subir máximo 10 fotos por producto")
      .default([]),
    variantes: z
      .array(
        z.object({
          etiqueta: z.string().trim().min(1, "Escribe el tamaño o presentación").max(80),
          precioUsd: precioCadenaSchema,
          disponible: z.boolean().default(true),
          ordenVisual: z.number().int().min(0),
        })
      )
      .max(12)
      .default([]),
    necesidadIds: z.array(z.string().uuid()).default([]),
  })
  .refine(
    (data) =>
      data.precioOfertaUsd === null ||
      Number(data.precioOfertaUsd) < Number(data.precioBaseUsd),
    {
      message: "El precio de oferta debe ser menor que el precio normal.",
      path: ["precioOfertaUsd"],
    }
  );

function revalidarCatalogo(slug?: string) {
  revalidatePath("/");
  revalidatePath("/productos");
  if (slug) revalidatePath(`/productos/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
}

export async function obtenerProductoDetalleParaModalAdmin(
  id: string
): Promise<ProductoDetalleCompleto | null> {
  await requerirSesionAdmin();
  if (!z.string().uuid().safeParse(id).success) return null;
  return repositorioCatalogo.obtenerDetallePorId(id);
}

const esquemaLoteIds = z.array(z.string().uuid()).min(1, "Selecciona al menos un producto").max(200);

export async function actualizarProductosEnLoteAdmin(
  ids: string[],
  cambios: CambiosLoteProducto
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacionIds = esquemaLoteIds.safeParse(ids);
  if (!validacionIds.success) {
    return { exito: false, mensaje: "Selecciona al menos un producto." };
  }

  const contexto = await obtenerContextoPeticion();
  const cantidad = await ejecutarTransaccionAcid(async (tx) => {
    const n = await repositorioCatalogo.actualizarEnLote(validacionIds.data, cambios, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_ACTUALIZADO",
        tipoEntidad: "producto_lote",
        detalle: { cantidad: n, cambios },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
    return n;
  });

  revalidarCatalogo();
  return {
    exito: true,
    mensaje: `Se actualizaron ${cantidad} producto(s) al mismo tiempo.`,
  };
}

export async function eliminarProductosEnLoteAdmin(
  ids: string[]
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacionIds = esquemaLoteIds.safeParse(ids);
  if (!validacionIds.success) {
    return { exito: false, mensaje: "Selecciona al menos un producto." };
  }

  const contexto = await obtenerContextoPeticion();
  const res = await ejecutarTransaccionAcid(async (tx) => {
    const borrado = await repositorioCatalogo.eliminarEnLote(validacionIds.data, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_ELIMINADO",
        tipoEntidad: "producto_lote",
        detalle: { cantidadEliminada: borrado.eliminados },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
    return borrado;
  });

  for (const publicId of res.publicIdsNube) {
    try {
      await almacenamientoCloudinary.eliminarImagen(publicId);
    } catch {
      // Limpieza best-effort posterior al COMMIT
    }
  }

  revalidarCatalogo();
  return {
    exito: true,
    mensaje: `Se eliminaron ${res.eliminados} producto(s) del catálogo.`,
  };
}

export interface FilaCreacionRapidaProducto {
  nombre: string;
  categoriaId: string;
  lineaId?: string | null;
  precioBaseUsd: string;
  resumenCorto?: string;
  fotoUrl?: string;
  esDestacado?: boolean;
  activo?: boolean;
}

export async function crearVariosProductosAdmin(
  filas: FilaCreacionRapidaProducto[]
): Promise<{ exito: boolean; mensaje: string; creados: number }> {
  const sesion = await requerirSesionAdmin();
  if (filas.length === 0) {
    return { exito: false, mensaje: "Agrega al menos una fila de producto.", creados: 0 };
  }
  if (filas.length > 50) {
    return { exito: false, mensaje: "Puedes crear hasta 50 productos por lote.", creados: 0 };
  }

  const validados: DatosGuardarProducto[] = [];
  for (let i = 0; i < filas.length; i += 1) {
    const f = filas[i];
    if (!f) continue;

    const candidato = {
      nombre: f.nombre,
      categoriaId: f.categoriaId,
      lineaId: f.lineaId || null,
      precioBaseUsd: f.precioBaseUsd,
      precioOfertaUsd: null,
      mostrarPrecio: true,
      estadoStock: "disponible" as const,
      esDestacado: Boolean(f.esDestacado),
      esOferta: false,
      activo: f.activo ?? true,
      resumenCorto: f.resumenCorto || "",
      imagenes: f.fotoUrl?.trim()
        ? [
            {
              url: f.fotoUrl.trim(),
              ordenVisual: 0,
              esPrincipal: true,
              textoAlternativo: f.nombre,
            },
          ]
        : [],
      variantes: [],
      necesidadIds: [],
    };

    const parsed = esquemaProducto.safeParse(candidato);
    if (!parsed.success) {
      const detalle = parsed.error.issues[0]?.message ?? "Dato inválido";
      return {
        exito: false,
        mensaje: `Error en la fila ${i + 1} (${f.nombre || "sin nombre"}): ${detalle}.`,
        creados: 0,
      };
    }
    validados.push(parsed.data);
  }

  const contexto = await obtenerContextoPeticion();
  await ejecutarTransaccionAcid(async (tx) => {
    for (const item of validados) {
      const slugUnico = await repositorioCatalogo.generarSlugDisponible(
        generarSlug(item.nombre),
        undefined,
        tx
      );
      await repositorioCatalogo.guardarProducto(item, slugUnico, tx);
    }

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_CREADO",
        tipoEntidad: "producto_lote",
        detalle: { cantidadCreada: validados.length },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidarCatalogo();
  return {
    exito: true,
    mensaje: `¡Listo! Se crearon ${validados.length} producto(s) en tu catálogo.`,
    creados: validados.length,
  };
}

export async function obtenerDatosListaAdmin(): Promise<{
  productos: ProductoAdminListado[];
  taxonomias: TaxonomiasCatalogo;
}> {
  await requerirSesionAdmin();
  const [lista, taxonomias] = await Promise.all([
    repositorioCatalogo.listarParaAdmin(),
    repositorioCatalogo.obtenerTaxonomias(),
  ]);
  return { productos: lista, taxonomias };
}

export async function obtenerDatosEditorProducto(id?: string): Promise<{
  producto: ProductoDetalleCompleto | null;
  taxonomias: TaxonomiasCatalogo;
}> {
  await requerirSesionAdmin();
  const [producto, taxonomias] = await Promise.all([
    id ? repositorioCatalogo.obtenerDetallePorId(id) : Promise.resolve(null),
    repositorioCatalogo.obtenerTaxonomias(),
  ]);
  return { producto, taxonomias };
}

export async function guardarProductoAdmin(
  datosCrudos: DatosGuardarProducto
): Promise<{ exito: boolean; mensaje: string; productoId?: string }> {
  const sesion = await requerirSesionAdmin();
  const validacion = esquemaProducto.safeParse(datosCrudos);
  if (!validacion.success) {
    return {
      exito: false,
      mensaje: validacion.error.issues[0]?.message ?? "Revisa los campos del producto.",
    };
  }

  const d = validacion.data;
  const contexto = await obtenerContextoPeticion();

  try {
    const resultado = await ejecutarTransaccionAcid(async (tx) => {
      const previo = d.id ? await repositorioCatalogo.obtenerDetallePorId(d.id, tx) : null;
      const slugBase = generarSlug(d.nombre) || "producto";
      const slugUnico = await repositorioCatalogo.generarSlugDisponible(slugBase, d.id, tx);

      const guardado = await repositorioCatalogo.guardarProducto(d, slugUnico, tx);

      const camposModificados: string[] = [];
      let cambioPrecio = false;
      let precioAnterior: string | null = null;
      let precioOfertaAnterior: string | null = null;

      if (previo) {
        const basePrev = Number(previo.precioBaseUsd).toFixed(2);
        const baseNuevo = Number(d.precioBaseUsd).toFixed(2);
        if (basePrev !== baseNuevo) {
          cambioPrecio = true;
          precioAnterior = basePrev;
          camposModificados.push("Precio principal");
        }

        const ofertaPrev = previo.precioOfertaUsd ? Number(previo.precioOfertaUsd).toFixed(2) : null;
        const ofertaNueva = d.precioOfertaUsd ? Number(d.precioOfertaUsd).toFixed(2) : null;
        if (ofertaPrev !== ofertaNueva) {
          cambioPrecio = true;
          precioOfertaAnterior = ofertaPrev;
          camposModificados.push("Precio de oferta");
        }

        const firmaVarsPrev = previo.variantes
          .map((v) => `${v.etiqueta}:${Number(v.precioUsd).toFixed(2)}`)
          .join("|");
        const firmaVarsNueva = d.variantes
          .map((v) => `${v.etiqueta}:${Number(v.precioUsd).toFixed(2)}`)
          .join("|");
        if (firmaVarsPrev !== firmaVarsNueva) {
          cambioPrecio = true;
          camposModificados.push("Tamaños y precios");
        }

        if (previo.nombre !== d.nombre) camposModificados.push("Nombre");
        if (previo.activo !== d.activo) camposModificados.push("Visibilidad");
        if (previo.estadoStock !== d.estadoStock) camposModificados.push("Disponibilidad");
        if (previo.esOferta !== d.esOferta) camposModificados.push("Estado de oferta");
        if (previo.mostrarPrecio !== d.mostrarPrecio) camposModificados.push("Mostrar precio");
        if (
          (previo.detalles ?? "") !== (d.detalles ?? "") ||
          (previo.resumenCorto ?? "") !== (d.resumenCorto ?? "")
        ) {
          camposModificados.push("Descripción");
        }
        if (previo.imagenes.length !== d.imagenes.length) camposModificados.push("Fotos");
      }

      const accionAuditoria = !d.id
        ? "PRODUCTO_CREADO"
        : cambioPrecio
          ? "PRODUCTO_PRECIO_MODIFICADO"
          : "PRODUCTO_ACTUALIZADO";

      await registradorAuditoria.registrar(
        {
          usuarioId: sesion.usuarioId,
          accion: accionAuditoria,
          tipoEntidad: "producto",
          entidadId: guardado.id,
          detalle: {
            nombre: d.nombre,
            precioBaseUsd: d.precioBaseUsd,
            precioOfertaUsd: d.precioOfertaUsd,
            cambioPrecio,
            precioAnterior,
            precioNuevo: cambioPrecio ? Number(d.precioBaseUsd).toFixed(2) : null,
            precioOfertaAnterior,
            precioOfertaNuevo: d.precioOfertaUsd ? Number(d.precioOfertaUsd).toFixed(2) : null,
            camposModificados,
          },
          direccionIp: contexto.direccionIp,
        },
        tx
      );

      return guardado;
    });

    revalidarCatalogo(resultado.slug);
    return {
      exito: true,
      mensaje: d.id
        ? "Los cambios del producto se guardaron correctamente."
        : "Producto agregado a tu catálogo correctamente.",
      productoId: resultado.id,
    };
  } catch (error) {
    const texto = error instanceof Error ? error.message : "";
    if (texto.includes("productos_sku_unique")) {
      return { exito: false, mensaje: "Ya existe otro producto con ese código interno." };
    }
    return {
      exito: false,
      mensaje: "No pudimos guardar el producto. Verifica los campos e intenta nuevamente.",
    };
  }
}

export async function alternarBanderaProductoAdmin(
  id: string,
  campo: BanderaProducto,
  valor: boolean
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    const previo = await repositorioCatalogo.obtenerDetallePorId(id, tx);
    await repositorioCatalogo.alternarBandera(id, campo, valor, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_ACTUALIZADO",
        tipoEntidad: "producto",
        entidadId: id,
        detalle: { nombre: previo?.nombre ?? "Producto", campo, valor },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidarCatalogo();

  const mensajePorCampo: Record<BanderaProducto, string> = {
    activo: valor ? "Producto visible en tu página." : "Producto ocultado de tu página.",
    esDestacado: valor
      ? "Producto agregado a Más Vendidos."
      : "Producto retirado de Más Vendidos.",
    esOferta: valor ? "Producto marcado como Oferta." : "Oferta desactivada en este producto.",
  };

  return { exito: true, mensaje: mensajePorCampo[campo] };
}

export async function duplicarProductoAdmin(
  id: string
): Promise<{ exito: boolean; mensaje: string; nuevoId?: string }> {
  const sesion = await requerirSesionAdmin();
  const contexto = await obtenerContextoPeticion();

  const nuevo = await ejecutarTransaccionAcid(async (tx) => {
    const original = await repositorioCatalogo.obtenerDetallePorId(id, tx);
    if (!original) return null;

    const nombreCopia = `${original.nombre} (Copia)`;
    const slugUnico = await repositorioCatalogo.generarSlugDisponible(
      generarSlug(nombreCopia),
      undefined,
      tx
    );

    const creado = await repositorioCatalogo.guardarProducto(
      {
        nombre: nombreCopia,
        sku: null,
        resumenCorto: original.resumenCorto,
        detalles: original.detalles,
        beneficios: original.beneficios,
        modoUso: original.modoUso,
        ingredientesClave: original.ingredientesClave,
        ingredientesCompletos: original.ingredientesCompletos,
        precioBaseUsd: original.precioBaseUsd,
        precioOfertaUsd: original.precioOfertaUsd,
        mostrarPrecio: original.mostrarPrecio,
        estadoStock: original.estadoStock,
        esDestacado: false,
        esOferta: original.esOferta,
        activo: false, // Queda oculto como borrador hasta que el proveedor lo revise
        categoriaId: original.categoriaId,
        lineaId: original.lineaId,
        imagenes: original.imagenes.map((img, i) => ({
          url: img.url,
          publicIdNube: null, // No comparte ownership destructivo en Cloudinary
          textoAlternativo: img.textoAlternativo,
          ordenVisual: i,
          esPrincipal: i === 0,
        })),
        variantes: original.variantes.map((v, i) => ({
          etiqueta: v.etiqueta,
          precioUsd: v.precioUsd,
          disponible: v.disponible,
          ordenVisual: i,
        })),
        necesidadIds: original.necesidadIds,
      },
      slugUnico,
      tx
    );

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_CREADO",
        tipoEntidad: "producto",
        entidadId: creado.id,
        detalle: { duplicadoDe: id, nombre: nombreCopia },
        direccionIp: contexto.direccionIp,
      },
      tx
    );

    return creado;
  });

  if (!nuevo) {
    return { exito: false, mensaje: "No encontramos el producto a duplicar." };
  }

  revalidarCatalogo();
  return {
    exito: true,
    mensaje: "Copia creada en modo oculto para que puedas editarla sin afectar tu página.",
    nuevoId: nuevo.id,
  };
}

export async function eliminarProductoAdmin(
  id: string
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const contexto = await obtenerContextoPeticion();

  const eliminado = await ejecutarTransaccionAcid(async (tx) => {
    const res = await repositorioCatalogo.eliminar(id, tx);
    if (!res) return null;

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_ELIMINADO",
        tipoEntidad: "producto",
        entidadId: id,
        detalle: { nombre: res.nombre },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
    return res;
  });

  if (!eliminado) {
    return { exito: false, mensaje: "No se encontró el producto." };
  }

  // Limpieza best-effort en Cloudinary después del COMMIT ACID
  for (const publicId of eliminado.publicIdsNube) {
    try {
      await almacenamientoCloudinary.eliminarImagen(publicId);
    } catch {
      // No interrumpe la eliminación ya confirmada en PostgreSQL
    }
  }

  revalidarCatalogo();
  return { exito: true, mensaje: `"${eliminado.nombre}" fue eliminado del catálogo.` };
}

// =============================================================================
// IMPORTACIÓN MASIVA DESDE EXCEL / CSV (ACID: todo el lote o nada)
// =============================================================================

function parsearLineaCsv(linea: string, separador: string): string[] {
  const resultado: string[] = [];
  let actual = "";
  let enComillas = false;

  for (let i = 0; i < linea.length; i += 1) {
    const c = linea[i];
    if (c === '"') {
      if (enComillas && linea[i + 1] === '"') {
        actual += '"';
        i += 1;
      } else {
        enComillas = !enComillas;
      }
    } else if (c === separador && !enComillas) {
      resultado.push(actual.trim());
      actual = "";
    } else {
      actual += c;
    }
  }
  resultado.push(actual.trim());
  return resultado;
}

export async function importarProductosDesdeCsvAdmin(
  contenidoCsv: string
): Promise<{ exito: boolean; mensaje: string; importados: number }> {
  const sesion = await requerirSesionAdmin();

  const textoLimpio = contenidoCsv.replace(/^\uFEFF/, "").trim();
  if (!textoLimpio) {
    return { exito: false, mensaje: "El archivo está vacío.", importados: 0 };
  }

  const lineas = textoLimpio
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lineas.length < 2) {
    return {
      exito: false,
      mensaje: "El archivo debe tener encabezados y al menos una fila de producto.",
      importados: 0,
    };
  }

  if (lineas.length > 201) {
    return {
      exito: false,
      mensaje: "Por seguridad, puedes importar hasta 200 productos por archivo.",
      importados: 0,
    };
  }

  const cabeceraCruda = lineas[0] ?? "";
  const separador = cabeceraCruda.split(";").length > cabeceraCruda.split(",").length ? ";" : ",";
  const cabeceras = parsearLineaCsv(cabeceraCruda, separador).map((h) =>
    generarSlug(h).replace(/-/g, "_")
  );

  const taxonomias = await repositorioCatalogo.obtenerTaxonomias();
  const catPorClave = new Map<string, string>();
  for (const c of taxonomias.categorias) {
    catPorClave.set(c.slug, c.id);
    catPorClave.set(generarSlug(c.nombre), c.id);
  }
  const categoriaDefecto = taxonomias.categorias[0]?.id;
  if (!categoriaDefecto) {
    return { exito: false, mensaje: "No hay categorías activas registradas.", importados: 0 };
  }

  const lineaPorClave = new Map<string, string>();
  for (const l of taxonomias.lineas) {
    lineaPorClave.set(l.slug, l.id);
    lineaPorClave.set(generarSlug(l.nombre), l.id);
  }

  const registrosValidos: DatosGuardarProducto[] = [];

  for (let i = 1; i < lineas.length; i += 1) {
    const columnas = parsearLineaCsv(lineas[i] ?? "", separador);
    const fila: Record<string, string> = {};
    cabeceras.forEach((col, idx) => {
      fila[col] = columnas[idx] ?? "";
    });

    const nombre = fila["nombre"] ?? "";
    const precio = fila["precio_usd"] || fila["precio"] || "";
    const catTexto = fila["categoria"] ?? "";
    const lineaTexto = fila["linea"] ?? "";
    const fotoUrl = fila["foto_url"] || fila["imagen_url"] || "";
    const presentacionesCrudas = fila["presentaciones"] ?? "";

    const variantes = presentacionesCrudas
      .split("|")
      .map((bloque) => bloque.trim())
      .filter(Boolean)
      .map((bloque, idx) => {
        const [etiqueta, precioVar] = bloque.split(":").map((x) => x.trim());
        return {
          etiqueta: etiqueta ?? "",
          precioUsd: precioVar || precio,
          disponible: true,
          ordenVisual: idx,
        };
      })
      .filter((v) => v.etiqueta.length > 0);

    const candidato = {
      nombre,
      resumenCorto: fila["resumen_corto"] || fila["resumen"] || "",
      detalles: fila["detalles"] || "",
      beneficios: (fila["beneficios"] || "").replaceAll("|", "\n"),
      modoUso: fila["modo_uso"] || "",
      ingredientesClave: fila["ingredientes_clave"] || "",
      precioBaseUsd: precio,
      precioOfertaUsd: null,
      mostrarPrecio: true,
      estadoStock: "disponible" as const,
      esDestacado: ["si", "sí", "true", "1"].includes((fila["destacado"] ?? "").toLowerCase()),
      esOferta: false,
      activo: true,
      categoriaId: catPorClave.get(generarSlug(catTexto)) ?? categoriaDefecto,
      lineaId: lineaTexto ? (lineaPorClave.get(generarSlug(lineaTexto)) ?? null) : null,
      imagenes: fotoUrl
        ? [{ url: fotoUrl, ordenVisual: 0, esPrincipal: true, textoAlternativo: nombre }]
        : [],
      variantes,
      necesidadIds: [],
    };

    const validacion = esquemaProducto.safeParse(candidato);
    if (!validacion.success) {
      const detalle = validacion.error.issues[0]?.message ?? "Dato inválido";
      return {
        exito: false,
        mensaje: `Error en la fila ${i + 1} (${nombre || "sin nombre"}): ${detalle}. No se importó ningún producto para mantener tu catálogo limpio.`,
        importados: 0,
      };
    }

    registrosValidos.push(validacion.data);
  }

  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    for (const item of registrosValidos) {
      const slugUnico = await repositorioCatalogo.generarSlugDisponible(
        generarSlug(item.nombre),
        undefined,
        tx
      );
      await repositorioCatalogo.guardarProducto(item, slugUnico, tx);
    }

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "PRODUCTO_CREADO",
        tipoEntidad: "importacion_csv",
        detalle: { cantidadImportada: registrosValidos.length },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidarCatalogo();
  return {
    exito: true,
    mensaje: `¡Listo! Se importaron ${registrosValidos.length} producto(s) a tu catálogo.`,
    importados: registrosValidos.length,
  };
}
