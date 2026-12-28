import { notFound } from "next/navigation";
import { obtenerDatosEditorProducto } from "@/modules/catalog/application/catalog-service";
import { ProductFormClient } from "@/modules/catalog/presentation/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminEditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { producto, taxonomias } = await obtenerDatosEditorProducto(id);
  if (!producto) {
    notFound();
  }

  return <ProductFormClient producto={producto} taxonomias={taxonomias} />;
}
