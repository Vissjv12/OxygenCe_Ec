interface ProductVisualPlaceholderProps {
  nombre: string;
  linea?: string | null;
  variante?: "principal" | "secundaria";
}

/**
 * Placeholder clínico elegante sobre #eaeaea mientras un producto aún no tiene foto en Cloudinary.
 */
export function ProductVisualPlaceholder({
  nombre,
  linea,
  variante = "principal",
}: ProductVisualPlaceholderProps) {
  const etiquetaCorta = nombre.split(" ").slice(0, 2).join(" ").toUpperCase();
  const esSecundaria = variante === "secundaria";

  return (
    <svg
      viewBox="0 0 240 240"
      className="h-full w-full select-none"
      role="img"
      aria-label={nombre}
      fill="none"
    >
      <rect width="240" height="240" fill={esSecundaria ? "#e8f3fb" : "#eaeaea"} />
      <circle
        cx="120"
        cy="124"
        r="74"
        fill={esSecundaria ? "#d2e7f7" : "#ffffff"}
        opacity={esSecundaria ? "0.7" : "0.65"}
      />
      {esSecundaria ? (
        <>
          <circle cx="120" cy="120" r="50" fill="#355f8a" opacity="0.12" />
          <text
            x="120"
            y="114"
            textAnchor="middle"
            fill="#355f8a"
            fontSize="12"
            fontWeight="700"
            letterSpacing="1.2"
          >
            O₂ TEXTURA
          </text>
          <text x="120" y="134" textAnchor="middle" fill="#616161" fontSize="10">
            {linea || "OxygenCeuticals"}
          </text>
        </>
      ) : (
        <>
          <rect
            x="84"
            y="64"
            width="72"
            height="128"
            rx="14"
            fill="#ffffff"
            stroke="#355f8a"
            strokeWidth="1.6"
          />
          <rect x="100" y="40" width="40" height="24" rx="4" fill="#355f8a" />
          <rect x="96" y="98" width="48" height="4" rx="2" fill="#355f8a" />
          <text x="120" y="122" textAnchor="middle" fill="#343434" fontSize="10" fontWeight="700">
            {etiquetaCorta}
          </text>
          <text x="120" y="138" textAnchor="middle" fill="#616161" fontSize="8.5">
            OxygenCeuticals
          </text>
          <text x="120" y="168" textAnchor="middle" fill="#355f8a" fontSize="8" fontWeight="600">
            {linea || "O₂ POST CARE"}
          </text>
        </>
      )}
    </svg>
  );
}
