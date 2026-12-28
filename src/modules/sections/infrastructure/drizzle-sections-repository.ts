import { asc, eq, sql } from "drizzle-orm";
import { obtenerDb, type TransaccionBD } from "@/core/db";
import { elementosSeccion, seccionesSitio } from "@/core/db/schema";
import type {
  ElementoSeccion,
  SeccionConElementos,
  SeccionSitio,
  TipoRedireccion,
  UbicacionSeccion,
} from "../domain/entities";
import type { DatosGuardarElemento, IRepositorioSecciones } from "../domain/repositories";

function mapearSeccion(f: typeof seccionesSitio.$inferSelect): SeccionSitio {
  return {
    id: f.id,
    clave: f.clave,
    tipoModulo: f.tipoModulo,
    titulo: f.titulo,
    subtitulo: f.subtitulo,
    ubicacion: f.ubicacion as UbicacionSeccion,
    habilitada: f.habilitada,
    ordenVisual: f.ordenVisual,
    configuracionJson: f.configuracionJson,
  };
}

function mapearElemento(f: typeof elementosSeccion.$inferSelect): ElementoSeccion {
  return {
    id: f.id,
    seccionId: f.seccionId,
    slug: f.slug,
    titulo: f.titulo,
    subtitulo: f.subtitulo,
    descripcion: f.descripcion,
    imagenesJson: f.imagenesJson,
    textoBoton: f.textoBoton,
    tipoRedireccion: f.tipoRedireccion as TipoRedireccion,
    urlDestino: f.urlDestino,
    datosExtra: f.datosExtra,
    ordenVisual: f.ordenVisual,
    activo: f.activo,
  };
}

export class RepositorioSeccionesDrizzle implements IRepositorioSecciones {
  async listarTodasConElementos(): Promise<SeccionConElementos[]> {
    const db = obtenerDb();
    const [secciones, elementos] = await Promise.all([
      db.select().from(seccionesSitio).orderBy(asc(seccionesSitio.ordenVisual)),
      db.select().from(elementosSeccion).orderBy(asc(elementosSeccion.ordenVisual)),
    ]);

    const elementosPorSeccion = new Map<string, ElementoSeccion[]>();
    for (const el of elementos) {
      const lista = elementosPorSeccion.get(el.seccionId) ?? [];
      lista.push(mapearElemento(el));
      elementosPorSeccion.set(el.seccionId, lista);
    }

    return secciones.map((sec) => ({
      ...mapearSeccion(sec),
      elementos: elementosPorSeccion.get(sec.id) ?? [],
    }));
  }

  async obtenerPorId(id: string, tx?: TransaccionBD): Promise<SeccionSitio | null> {
    const db = tx ?? obtenerDb();
    const [fila] = await db
      .select()
      .from(seccionesSitio)
      .where(eq(seccionesSitio.id, id))
      .limit(1);

    return fila ? mapearSeccion(fila) : null;
  }

  async actualizarVisibilidad(
    id: string,
    habilitada: boolean,
    tx?: TransaccionBD
  ): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(seccionesSitio)
      .set({ habilitada, actualizadoEn: new Date() })
      .where(eq(seccionesSitio.id, id));
  }

  async actualizarTextos(
    id: string,
    titulo: string,
    subtitulo: string | null,
    tx?: TransaccionBD
  ): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(seccionesSitio)
      .set({ titulo, subtitulo, actualizadoEn: new Date() })
      .where(eq(seccionesSitio.id, id));
  }

  async actualizarOrden(id: string, ordenVisual: number, tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(seccionesSitio)
      .set({ ordenVisual, actualizadoEn: new Date() })
      .where(eq(seccionesSitio.id, id));
  }

  async guardarElemento(
    datos: DatosGuardarElemento,
    tx?: TransaccionBD
  ): Promise<ElementoSeccion> {
    const db = tx ?? obtenerDb();

    if (datos.id) {
      const [actualizado] = await db
        .update(elementosSeccion)
        .set({
          slug: datos.slug,
          titulo: datos.titulo,
          subtitulo: datos.subtitulo,
          descripcion: datos.descripcion,
          imagenesJson: datos.imagenesJson,
          textoBoton: datos.textoBoton,
          tipoRedireccion: datos.tipoRedireccion,
          urlDestino: datos.urlDestino,
          activo: datos.activo,
          actualizadoEn: new Date(),
        })
        .where(eq(elementosSeccion.id, datos.id))
        .returning();

      if (!actualizado) {
        throw new Error("No se encontró el contenido a actualizar.");
      }
      return mapearElemento(actualizado);
    }

    const [maxOrden] = await db
      .select({ max: sql<number>`coalesce(max(${elementosSeccion.ordenVisual}), 0)::int` })
      .from(elementosSeccion)
      .where(eq(elementosSeccion.seccionId, datos.seccionId));

    const [creado] = await db
      .insert(elementosSeccion)
      .values({
        seccionId: datos.seccionId,
        slug: datos.slug,
        titulo: datos.titulo,
        subtitulo: datos.subtitulo,
        descripcion: datos.descripcion,
        imagenesJson: datos.imagenesJson,
        textoBoton: datos.textoBoton,
        tipoRedireccion: datos.tipoRedireccion,
        urlDestino: datos.urlDestino,
        ordenVisual: (maxOrden?.max ?? 0) + 1,
        activo: datos.activo,
      })
      .returning();

    if (!creado) {
      throw new Error("No se pudo guardar el contenido.");
    }
    return mapearElemento(creado);
  }

  async eliminarElemento(elementoId: string, tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    await db.delete(elementosSeccion).where(eq(elementosSeccion.id, elementoId));
  }
}

export const repositorioSecciones = new RepositorioSeccionesDrizzle();
