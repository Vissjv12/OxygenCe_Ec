import type { TransaccionBD } from "@/core/db";
import type { ImagenElementoJson } from "@/core/db/schema";
import type {
  ElementoSeccion,
  SeccionConElementos,
  SeccionSitio,
  TipoRedireccion,
} from "./entities";

export interface DatosGuardarElemento {
  id?: string;
  seccionId: string;
  slug: string;
  titulo: string;
  subtitulo: string | null;
  descripcion: string | null;
  imagenesJson: ImagenElementoJson[];
  textoBoton: string | null;
  tipoRedireccion: TipoRedireccion;
  urlDestino: string | null;
  activo: boolean;
}

export interface IRepositorioSecciones {
  listarTodasConElementos(): Promise<SeccionConElementos[]>;
  obtenerPorId(id: string, tx?: TransaccionBD): Promise<SeccionSitio | null>;
  actualizarVisibilidad(id: string, habilitada: boolean, tx?: TransaccionBD): Promise<void>;
  actualizarTextos(
    id: string,
    titulo: string,
    subtitulo: string | null,
    tx?: TransaccionBD
  ): Promise<void>;
  actualizarOrden(id: string, ordenVisual: number, tx?: TransaccionBD): Promise<void>;
  guardarElemento(datos: DatosGuardarElemento, tx?: TransaccionBD): Promise<ElementoSeccion>;
  eliminarElemento(elementoId: string, tx?: TransaccionBD): Promise<void>;
}
