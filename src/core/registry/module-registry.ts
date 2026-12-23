import type { IDefinicionModulo } from "@/core/contracts";

/**
 * Registro central de módulos (Open/Closed Principle).
 * Permite incorporar nuevos módulos (como Tratamientos -> Oxygen Ecuador)
 * sin modificar el núcleo ni el módulo de catálogo.
 */
class RegistroModulos {
  private readonly modulos = new Map<string, IDefinicionModulo>();

  registrar(modulo: IDefinicionModulo): void {
    this.modulos.set(modulo.clave, modulo);
  }

  obtener(clave: string): IDefinicionModulo | undefined {
    return this.modulos.get(clave);
  }

  listar(): IDefinicionModulo[] {
    return Array.from(this.modulos.values());
  }
}

export const registroModulos = new RegistroModulos();

// Módulos base registrados desde Fase 0
registroModulos.registrar({
  clave: "catalogo",
  nombreAmigable: "Mis Productos",
  descripcion: "Catálogo dermocosmético con fotos, descripciones, precios y pedido directo a WhatsApp.",
  rutaPublica: "/productos",
  rutaAdmin: "/admin/productos",
  habilitadoPorDefecto: true,
});

registroModulos.registrar({
  clave: "tratamientos_ec",
  nombreAmigable: "Tratamientos — Oxygen Ecuador",
  descripcion: "Módulo extensible para mostrar tratamientos con fotos, descripción y botón de redirección.",
  rutaPublica: "/tratamientos",
  rutaAdmin: "/admin/secciones",
  habilitadoPorDefecto: false,
});
