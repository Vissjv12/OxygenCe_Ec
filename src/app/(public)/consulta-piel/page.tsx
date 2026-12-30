import type { Metadata } from "next";
import { obtenerDatosBaseStorefront } from "@/modules/storefront/application/storefront-service";
import { SectionViewTracker } from "@/modules/storefront/presentation/SectionViewTracker";
import { SkinQuizExperience } from "@/modules/quiz/presentation/SkinQuizExperience";

export const metadata: Metadata = {
  title: "Consulta de Piel | Quiz de Recomendación",
  description:
    "Responde 6 preguntas rápidas y descubre qué productos dermocosméticos de OxygenCeuticals se adaptan mejor a tu piel y clima en Ecuador.",
};

export const dynamic = "force-dynamic";

export default async function ConsultaPielPage() {
  const { config } = await obtenerDatosBaseStorefront();

  return (
    <>
      <SectionViewTracker seccion="Consulta de Piel (Quiz)" />
      <SkinQuizExperience whatsapp={config.whatsapp} />
    </>
  );
}
