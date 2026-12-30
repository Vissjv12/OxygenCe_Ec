import { and, asc, count, desc, eq, ilike, inArray, ne, or } from "drizzle-orm";
import { obtenerDb, type TransaccionBD } from "@/core/db";
import {
  categorias,
  imagenesProducto,
  lineasProducto,
  necesidadesPiel,
  productoNecesidades,
  productos,
  variantesProducto,
} from "@/core/db/schema";
import type {
  DatosGuardarProducto,
  EstadoStockProducto,
  ProductoAdminListado,
  ProductoDetalleCompleto,
  TaxonomiasCatalogo,
} from "../domain/entities";
import type {
  BanderaProducto,
  CambiosLoteProducto,
  FiltroCatalogoPublico,
  IRepositorioAdminCatalogo,
  IRepositorioLecturaProducto,
  ResumenProducto,
} from "../domain/repositories";

export class RepositorioCatalogoDrizzle
  implements IRepositorioLecturaProducto, IRepositorioAdminCatalogo
{
  async obtenerTaxonomias(): Promise<TaxonomiasCatalogo> {
    const db = obtenerDb();
    const [cats, lineas, necs] = await Promise.all([
      db
        .select({ id: categorias.id, slug: categorias.slug, nombre: categorias.nombre })
        .from(categorias)
        .where(eq(categorias.activo, true))
        .orderBy(asc(categorias.ordenVisual), asc(categorias.nombre)),
      db
        .select({ id: lineasProducto.id, slug: lineasProducto.slug, nombre: lineasProducto.nombre })
        .from(lineasProducto)
        .where(eq(lineasProducto.activo, true))
        .orderBy(asc(lineasProducto.ordenVisual), asc(lineasProducto.nombre)),
      db
        .select({
          id: necesidadesPiel.id,
          slug: necesidadesPiel.slug,
          nombre: necesidadesPiel.nombre,
          imagenUrl: necesidadesPiel.imagenUrl,
        })
        .from(necesidadesPiel)
        .where(eq(necesidadesPiel.activo, true))
        .orderBy(asc(necesidadesPiel.ordenVisual), asc(necesidadesPiel.nombre)),
    ]);

    return { categorias: cats, lineas, necesidades: necs };
  }

  private async construirCondicionesPublicas(filtro: FiltroCatalogoPublico) {
    const db = obtenerDb();
    const condiciones = [eq(productos.activo, true)];

    if (filtro.soloDestacados) {
      condiciones.push(eq(productos.esDestacado, true));
    }
    if (filtro.soloOfertas) {
      condiciones.push(eq(productos.esOferta, true));
    }
    if (filtro.busqueda && filtro.busqueda.trim().length > 0) {
      const patron = `%${filtro.busqueda.trim()}%`;
      condiciones.push(
        or(
          ilike(productos.nombre, patron),
          ilike(productos.resumenCorto, patron),
          ilike(productos.ingredientesClave, patron)
        )!
      );
    }

    if (filtro.categoriaSlug) {
      const [cat] = await db
        .select({ id: categorias.id })
        .from(categorias)
        .where(eq(categorias.slug, filtro.categoriaSlug))
        .limit(1);
      if (!cat) return null;
      condiciones.push(eq(productos.categoriaId, cat.id));
    }

    if (filtro.lineaSlug) {
      const [linea] = await db
        .select({ id: lineasProducto.id })
        .from(lineasProducto)
        .where(eq(lineasProducto.slug, filtro.lineaSlug))
        .limit(1);
      if (!linea) return null;
      condiciones.push(eq(productos.lineaId, linea.id));
    }

    if (filtro.necesidadSlug) {
      const [nec] = await db
        .select({ id: necesidadesPiel.id })
        .from(necesidadesPiel)
        .where(eq(necesidadesPiel.slug, filtro.necesidadSlug))
        .limit(1);
      if (!nec) return null;
      const rels = await db
        .select({ productoId: productoNecesidades.productoId })
        .from(productoNecesidades)
        .where(eq(productoNecesidades.necesidadId, nec.id));
      const ids = rels.map((r) => r.productoId);
      if (ids.length === 0) return null;
      condiciones.push(inArray(productos.id, ids));
    }

    return condiciones;
  }

  async contarPublicos(filtro: FiltroCatalogoPublico): Promise<number> {
    const condiciones = await this.construirCondicionesPublicas(filtro);
    if (!condiciones) return 0;

    const db = obtenerDb();
    const [res] = await db
      .select({ total: count() })
      .from(productos)
      .where(and(...condiciones));
    return Number(res?.total ?? 0);
  }

  async listarPublicos(filtro: FiltroCatalogoPublico): Promise<ResumenProducto[]> {
    const condiciones = await this.construirCondicionesPublicas(filtro);
    if (!condiciones) return [];

    const db = obtenerDb();

    const ordenamiento = (() => {
      switch (filtro.orden) {
        case "precio_asc":
          return [asc(productos.precioBaseUsd), asc(productos.nombre)];
        case "precio_desc":
          return [desc(productos.precioBaseUsd), asc(productos.nombre)];
        case "az":
          return [asc(productos.nombre)];
        case "za":
          return [desc(productos.nombre)];
        default:
          return [desc(productos.esDestacado), asc(productos.ordenVisual), asc(productos.nombre)];
      }
    })();

    const limite = Math.min(Math.max(filtro.limite ?? 48, 1), 100);
    const pagina = Math.max(filtro.pagina ?? 1, 1);
    const offset = (pagina - 1) * limite;

    const filas = await db
      .select({
        id: productos.id,
        slug: productos.slug,
        nombre: productos.nombre,
        resumenCorto: productos.resumenCorto,
        beneficios: productos.beneficios,
        precioBaseUsd: productos.precioBaseUsd,
        precioOfertaUsd: productos.precioOfertaUsd,
        mostrarPrecio: productos.mostrarPrecio,
        estadoStock: productos.estadoStock,
        esDestacado: productos.esDestacado,
        esOferta: productos.esOferta,
        activo: productos.activo,
        categoriaNombre: categorias.nombre,
        lineaNombre: lineasProducto.nombre,
      })
      .from(productos)
      .innerJoin(categorias, eq(productos.categoriaId, categorias.id))
      .leftJoin(lineasProducto, eq(productos.lineaId, lineasProducto.id))
      .where(and(...condiciones))
      .orderBy(...ordenamiento)
      .limit(limite)
      .offset(offset);

    if (filas.length === 0) return [];

    const ids = filas.map((f) => f.id);
    const [imgs, vars] = await Promise.all([
      db
        .select()
        .from(imagenesProducto)
        .where(inArray(imagenesProducto.productoId, ids))
        .orderBy(desc(imagenesProducto.esPrincipal), asc(imagenesProducto.ordenVisual)),
      db
        .select()
        .from(variantesProducto)
        .where(inArray(variantesProducto.productoId, ids))
        .orderBy(asc(variantesProducto.ordenVisual)),
    ]);

    const imgsPorProd = new Map<string, string[]>();
    for (const img of imgs) {
      const arr = imgsPorProd.get(img.productoId) ?? [];
      arr.push(img.url);
      imgsPorProd.set(img.productoId, arr);
    }

    const varsPorProd = new Map<
      string,
      { id: string; etiqueta: string; precioUsd: string; disponible: boolean }[]
    >();
    for (const v of vars) {
      const arr = varsPorProd.get(v.productoId) ?? [];
      arr.push({
        id: v.id,
        etiqueta: v.etiqueta,
        precioUsd: v.precioUsd,
        disponible: v.disponible,
      });
      varsPorProd.set(v.productoId, arr);
    }

    return filas.map((f) => {
      const urls = imgsPorProd.get(f.id) ?? [];
      return {
        ...f,
        lineaNombre: f.lineaNombre ?? null,
        imagenPrincipalUrl: urls[0] ?? null,
        imagenSecundariaUrl: urls[1] ?? null,
        imagenesUrls: urls,
        variantes: varsPorProd.get(f.id) ?? [],
      };
    });
  }

  async listarParaAdmin(): Promise<ProductoAdminListado[]> {
    const db = obtenerDb();
    const filas = await db
      .select({
        id: productos.id,
        slug: productos.slug,
        sku: productos.sku,
        nombre: productos.nombre,
        precioBaseUsd: productos.precioBaseUsd,
        precioOfertaUsd: productos.precioOfertaUsd,
        mostrarPrecio: productos.mostrarPrecio,
        estadoStock: productos.estadoStock,
        esDestacado: productos.esDestacado,
        esOferta: productos.esOferta,
        activo: productos.activo,
        categoriaId: productos.categoriaId,
        categoriaNombre: categorias.nombre,
        lineaId: productos.lineaId,
        lineaNombre: lineasProducto.nombre,
        actualizadoEn: productos.actualizadoEn,
      })
      .from(productos)
      .innerJoin(categorias, eq(productos.categoriaId, categorias.id))
      .leftJoin(lineasProducto, eq(productos.lineaId, lineasProducto.id))
      .orderBy(desc(productos.actualizadoEn), asc(productos.nombre));

    if (filas.length === 0) return [];
    const ids = filas.map((f) => f.id);

    const [imgs, vars] = await Promise.all([
      db
        .select({
          productoId: imagenesProducto.productoId,
          url: imagenesProducto.url,
          esPrincipal: imagenesProducto.esPrincipal,
          ordenVisual: imagenesProducto.ordenVisual,
        })
        .from(imagenesProducto)
        .where(inArray(imagenesProducto.productoId, ids))
        .orderBy(desc(imagenesProducto.esPrincipal), asc(imagenesProducto.ordenVisual)),
      db
        .select({ productoId: variantesProducto.productoId })
        .from(variantesProducto)
        .where(inArray(variantesProducto.productoId, ids)),
    ]);

    const primeraImagen = new Map<string, string>();
    const conteoImgs = new Map<string, number>();
    for (const img of imgs) {
      if (!primeraImagen.has(img.productoId)) {
        primeraImagen.set(img.productoId, img.url);
      }
      conteoImgs.set(img.productoId, (conteoImgs.get(img.productoId) ?? 0) + 1);
    }

    const conteoVars = new Map<string, number>();
    for (const v of vars) {
      conteoVars.set(v.productoId, (conteoVars.get(v.productoId) ?? 0) + 1);
    }

    return filas.map((f) => ({
      ...f,
      estadoStock: f.estadoStock as EstadoStockProducto,
      lineaNombre: f.lineaNombre ?? null,
      imagenPrincipalUrl: primeraImagen.get(f.id) ?? null,
      totalImagenes: conteoImgs.get(f.id) ?? 0,
      totalVariantes: conteoVars.get(f.id) ?? 0,
    }));
  }

  private async construirDetalle(
    condicion: ReturnType<typeof eq>,
    tx?: TransaccionBD
  ): Promise<ProductoDetalleCompleto | null> {
    const db = tx ?? obtenerDb();
    const [fila] = await db
      .select({
        id: productos.id,
        slug: productos.slug,
        sku: productos.sku,
        nombre: productos.nombre,
        resumenCorto: productos.resumenCorto,
        detalles: productos.detalles,
        beneficios: productos.beneficios,
        modoUso: productos.modoUso,
        ingredientesClave: productos.ingredientesClave,
        ingredientesCompletos: productos.ingredientesCompletos,
        precioBaseUsd: productos.precioBaseUsd,
        precioOfertaUsd: productos.precioOfertaUsd,
        mostrarPrecio: productos.mostrarPrecio,
        estadoStock: productos.estadoStock,
        esDestacado: productos.esDestacado,
        esOferta: productos.esOferta,
        activo: productos.activo,
        categoriaId: productos.categoriaId,
        categoriaNombre: categorias.nombre,
        lineaId: productos.lineaId,
        lineaNombre: lineasProducto.nombre,
        metadatosExtra: productos.metadatosExtra,
      })
      .from(productos)
      .innerJoin(categorias, eq(productos.categoriaId, categorias.id))
      .leftJoin(lineasProducto, eq(productos.lineaId, lineasProducto.id))
      .where(condicion)
      .limit(1);

    if (!fila) return null;

    const [imgs, vars, necs] = await Promise.all([
      db
        .select()
        .from(imagenesProducto)
        .where(eq(imagenesProducto.productoId, fila.id))
        .orderBy(desc(imagenesProducto.esPrincipal), asc(imagenesProducto.ordenVisual)),
      db
        .select()
        .from(variantesProducto)
        .where(eq(variantesProducto.productoId, fila.id))
        .orderBy(asc(variantesProducto.ordenVisual)),
      db
        .select({
          id: necesidadesPiel.id,
          nombre: necesidadesPiel.nombre,
        })
        .from(productoNecesidades)
        .innerJoin(necesidadesPiel, eq(productoNecesidades.necesidadId, necesidadesPiel.id))
        .where(eq(productoNecesidades.productoId, fila.id)),
    ]);

    const imagenesDetalleRaw = (fila.metadatosExtra as Record<string, unknown> | null)?.imagenesDetalle;
    const imagenesDetalle = Array.isArray(imagenesDetalleRaw)
      ? imagenesDetalleRaw.filter((u): u is string => typeof u === "string" && u.trim().length > 0)
      : [];

    return {
      id: fila.id,
      slug: fila.slug,
      sku: fila.sku,
      nombre: fila.nombre,
      resumenCorto: fila.resumenCorto,
      detalles: fila.detalles,
      beneficios: fila.beneficios,
      modoUso: fila.modoUso,
      ingredientesClave: fila.ingredientesClave,
      ingredientesCompletos: fila.ingredientesCompletos,
      precioBaseUsd: fila.precioBaseUsd,
      precioOfertaUsd: fila.precioOfertaUsd,
      mostrarPrecio: fila.mostrarPrecio,
      estadoStock: fila.estadoStock as EstadoStockProducto,
      esDestacado: fila.esDestacado,
      esOferta: fila.esOferta,
      activo: fila.activo,
      categoriaId: fila.categoriaId,
      categoriaNombre: fila.categoriaNombre,
      lineaId: fila.lineaId,
      lineaNombre: fila.lineaNombre ?? null,
      imagenes: imgs.map((i) => ({
        id: i.id,
        url: i.url,
        publicIdNube: i.publicIdNube,
        textoAlternativo: i.textoAlternativo,
        ordenVisual: i.ordenVisual,
        esPrincipal: i.esPrincipal,
      })),
      imagenesDetalle,
      variantes: vars.map((v) => ({
        id: v.id,
        etiqueta: v.etiqueta,
        precioUsd: v.precioUsd,
        disponible: v.disponible,
        ordenVisual: v.ordenVisual,
      })),
      necesidadIds: necs.map((n) => n.id),
      necesidadNombres: necs.map((n) => n.nombre),
    };
  }

  async obtenerDetallePorSlug(slug: string): Promise<ProductoDetalleCompleto | null> {
    return this.construirDetalle(eq(productos.slug, slug));
  }

  async obtenerDetallePorId(id: string, tx?: TransaccionBD): Promise<ProductoDetalleCompleto | null> {
    return this.construirDetalle(eq(productos.id, id), tx);
  }

  async generarSlugDisponible(
    slugBase: string,
    excluirProductoId?: string,
    tx?: TransaccionBD
  ): Promise<string> {
    const db = tx ?? obtenerDb();
    const base = slugBase || "producto";

    for (let intento = 0; intento < 50; intento += 1) {
      const candidato = intento === 0 ? base : `${base}-${intento + 1}`;
      const cond = excluirProductoId
        ? and(eq(productos.slug, candidato), ne(productos.id, excluirProductoId))
        : eq(productos.slug, candidato);

      const existente = await db
        .select({ id: productos.id })
        .from(productos)
        .where(cond)
        .limit(1);

      if (existente.length === 0) {
        return candidato;
      }
    }

    return `${base}-${Date.now()}`;
  }

  async guardarProducto(
    datos: DatosGuardarProducto,
    slugUnico: string,
    tx: TransaccionBD
  ): Promise<{ id: string; slug: string }> {
    const ahora = new Date();
    const skuLimpio = datos.sku?.trim() ? datos.sku.trim() : null;

    let productoId = datos.id;

    if (productoId) {
      const [actualizado] = await tx
        .update(productos)
        .set({
          slug: slugUnico,
          sku: skuLimpio,
          nombre: datos.nombre,
          resumenCorto: datos.resumenCorto || null,
          detalles: datos.detalles || null,
          beneficios: datos.beneficios || null,
          modoUso: datos.modoUso || null,
          ingredientesClave: datos.ingredientesClave || null,
          ingredientesCompletos: datos.ingredientesCompletos || null,
          precioBaseUsd: datos.precioBaseUsd,
          precioOfertaUsd: datos.precioOfertaUsd || null,
          mostrarPrecio: datos.mostrarPrecio,
          estadoStock: datos.estadoStock,
          esDestacado: datos.esDestacado,
          esOferta: datos.esOferta,
          activo: datos.activo,
          categoriaId: datos.categoriaId,
          lineaId: datos.lineaId || null,
          actualizadoEn: ahora,
        })
        .where(eq(productos.id, productoId))
        .returning({ id: productos.id });

      if (!actualizado) {
        throw new Error("No encontramos el producto que intentas actualizar.");
      }
    } else {
      const [creado] = await tx
        .insert(productos)
        .values({
          slug: slugUnico,
          sku: skuLimpio,
          nombre: datos.nombre,
          resumenCorto: datos.resumenCorto || null,
          detalles: datos.detalles || null,
          beneficios: datos.beneficios || null,
          modoUso: datos.modoUso || null,
          ingredientesClave: datos.ingredientesClave || null,
          ingredientesCompletos: datos.ingredientesCompletos || null,
          precioBaseUsd: datos.precioBaseUsd,
          precioOfertaUsd: datos.precioOfertaUsd || null,
          mostrarPrecio: datos.mostrarPrecio,
          estadoStock: datos.estadoStock,
          esDestacado: datos.esDestacado,
          esOferta: datos.esOferta,
          activo: datos.activo,
          categoriaId: datos.categoriaId,
          lineaId: datos.lineaId || null,
        })
        .returning({ id: productos.id });

      if (!creado) {
        throw new Error("No se pudo crear el producto.");
      }
      productoId = creado.id;
    }

    // Sincronización ACID de galería (garantizando exactamente 1 foto principal en índice 0)
    await tx.delete(imagenesProducto).where(eq(imagenesProducto.productoId, productoId));
    if (datos.imagenes.length > 0) {
      await tx.insert(imagenesProducto).values(
        datos.imagenes.map((img, indice) => ({
          productoId: productoId!,
          url: img.url,
          publicIdNube: img.publicIdNube || null,
          textoAlternativo: img.textoAlternativo || datos.nombre,
          ordenVisual: indice,
          esPrincipal: indice === 0,
        }))
      );
    }

    // Sincronización ACID de presentaciones / tamaños
    await tx.delete(variantesProducto).where(eq(variantesProducto.productoId, productoId));
    if (datos.variantes.length > 0) {
      await tx.insert(variantesProducto).values(
        datos.variantes.map((v, indice) => ({
          productoId: productoId!,
          etiqueta: v.etiqueta,
          precioUsd: v.precioUsd,
          disponible: v.disponible,
          ordenVisual: indice,
        }))
      );
    }

    // Sincronización ACID de necesidades de piel (N:M)
    await tx.delete(productoNecesidades).where(eq(productoNecesidades.productoId, productoId));
    const necesidadesUnicas = Array.from(new Set(datos.necesidadIds));
    if (necesidadesUnicas.length > 0) {
      await tx.insert(productoNecesidades).values(
        necesidadesUnicas.map((necesidadId) => ({
          productoId: productoId!,
          necesidadId,
        }))
      );
    }

    return { id: productoId, slug: slugUnico };
  }

  async alternarBandera(
    id: string,
    campo: BanderaProducto,
    valor: boolean,
    tx?: TransaccionBD
  ): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(productos)
      .set({
        [campo]: valor,
        actualizadoEn: new Date(),
      })
      .where(eq(productos.id, id));
  }

  async actualizarEnLote(
    ids: string[],
    cambios: CambiosLoteProducto,
    tx: TransaccionBD
  ): Promise<number> {
    if (ids.length === 0) return 0;

    const actualizados = await tx
      .update(productos)
      .set({
        ...(cambios.activo !== undefined ? { activo: cambios.activo } : {}),
        ...(cambios.esDestacado !== undefined ? { esDestacado: cambios.esDestacado } : {}),
        ...(cambios.categoriaId !== undefined ? { categoriaId: cambios.categoriaId } : {}),
        ...(cambios.lineaId !== undefined ? { lineaId: cambios.lineaId } : {}),
        ...(cambios.estadoStock !== undefined ? { estadoStock: cambios.estadoStock } : {}),
        actualizadoEn: new Date(),
      })
      .where(inArray(productos.id, ids))
      .returning({ id: productos.id });

    return actualizados.length;
  }

  async eliminarEnLote(
    ids: string[],
    tx: TransaccionBD
  ): Promise<{ eliminados: number; publicIdsNube: string[] }> {
    if (ids.length === 0) return { eliminados: 0, publicIdsNube: [] };

    const imgs = await tx
      .select({ publicIdNube: imagenesProducto.publicIdNube })
      .from(imagenesProducto)
      .where(inArray(imagenesProducto.productoId, ids));

    const borrados = await tx
      .delete(productos)
      .where(inArray(productos.id, ids))
      .returning({ id: productos.id });

    return {
      eliminados: borrados.length,
      publicIdsNube: imgs
        .map((i) => i.publicIdNube)
        .filter((p): p is string => Boolean(p && p.trim().length > 0)),
    };
  }

  async eliminar(
    id: string,
    tx: TransaccionBD
  ): Promise<{ publicIdsNube: string[]; nombre: string } | null> {
    const [prod] = await tx
      .select({ nombre: productos.nombre })
      .from(productos)
      .where(eq(productos.id, id))
      .limit(1);

    if (!prod) return null;

    const imgs = await tx
      .select({ publicIdNube: imagenesProducto.publicIdNube })
      .from(imagenesProducto)
      .where(eq(imagenesProducto.productoId, id));

    await tx.delete(productos).where(eq(productos.id, id));

    return {
      nombre: prod.nombre,
      publicIdsNube: imgs
        .map((i) => i.publicIdNube)
        .filter((p): p is string => Boolean(p && p.trim().length > 0)),
    };
  }
}

export const repositorioCatalogo = new RepositorioCatalogoDrizzle();
