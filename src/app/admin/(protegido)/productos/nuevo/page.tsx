import { obtenerDatosEditorProducto } from "@/modules/catalog/application/catalog-service";
import { ProductFormClient } from "@/modules/catalog/presentation/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNuevoProductoPage() {
  const { taxonomias } = await obtenerDatosEditorProducto();
  return <ProductFormClient taxonomias={taxonomias} />;
}
