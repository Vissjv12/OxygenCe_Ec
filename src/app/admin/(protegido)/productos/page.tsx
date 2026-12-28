import { Package } from "lucide-react";

export default function AdminProductosPlaceholderPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-oxy-ice text-oxy-blue">
        <Package className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-oxy-title">Mis Productos</h1>
      <p className="mx-auto max-w-md text-sm text-oxy-body">
        Aquí podrás agregar, editar, duplicar y cargar masivamente tus productos con sus fotos,
        descripciones y precios (siguiente fase: Módulo Catálogo).
      </p>
    </div>
  );
}
