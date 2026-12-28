"use server";

import type { DatosGuardarProducto } from "../domain/entities";
import type { BanderaProducto, CambiosLoteProducto } from "../domain/repositories";
import {
  actualizarProductosEnLoteAdmin,
  alternarBanderaProductoAdmin,
  crearVariosProductosAdmin,
  duplicarProductoAdmin,
  eliminarProductoAdmin,
  eliminarProductosEnLoteAdmin,
  guardarProductoAdmin,
  importarProductosDesdeCsvAdmin,
  obtenerProductoDetalleParaModalAdmin,
  type FilaCreacionRapidaProducto,
} from "../application/catalog-service";

export async function accionObtenerProductoModal(id: string) {
  return obtenerProductoDetalleParaModalAdmin(id);
}

export async function accionGuardarProducto(datos: DatosGuardarProducto) {
  return guardarProductoAdmin(datos);
}

export async function accionAlternarBanderaProducto(
  id: string,
  campo: BanderaProducto,
  valor: boolean
) {
  return alternarBanderaProductoAdmin(id, campo, valor);
}

export async function accionDuplicarProducto(id: string) {
  return duplicarProductoAdmin(id);
}

export async function accionEliminarProducto(id: string) {
  return eliminarProductoAdmin(id);
}

export async function accionImportarCsvProductos(contenidoCsv: string) {
  return importarProductosDesdeCsvAdmin(contenidoCsv);
}

export async function accionActualizarLoteProductos(
  ids: string[],
  cambios: CambiosLoteProducto
) {
  return actualizarProductosEnLoteAdmin(ids, cambios);
}

export async function accionEliminarLoteProductos(ids: string[]) {
  return eliminarProductosEnLoteAdmin(ids);
}

export async function accionCrearVariosProductos(filas: FilaCreacionRapidaProducto[]) {
  return crearVariosProductosAdmin(filas);
}
