"use server";

import type { DatosGuardarProducto } from "../domain/entities";
import type { BanderaProducto } from "../domain/repositories";
import {
  alternarBanderaProductoAdmin,
  duplicarProductoAdmin,
  eliminarProductoAdmin,
  guardarProductoAdmin,
  importarProductosDesdeCsvAdmin,
} from "../application/catalog-service";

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
