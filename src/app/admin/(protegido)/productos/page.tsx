import { obtenerDatosListaAdmin } from "@/modules/catalog/application/catalog-service";
import { ProductsListClient } from "@/modules/catalog/presentation/ProductsListClient";

export const dynamic = "force-dynamic";

export default async function AdminProductosPage() {
  const { productos, taxonomias } = await obtenerDatosListaAdmin();
  return <ProductsListClient productos={productos} taxonomias={taxonomias} />;
}
