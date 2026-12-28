"use client";

interface ScrollFadeInProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Contenedor con transición suave de entrada que garantiza visibilidad 100% inmediata
 * en SSR, SEO y cualquier navegador sin riesgo de quedar oculto en opacity-0.
 */
export function ScrollFadeIn({ children, className = "" }: ScrollFadeInProps) {
  return <div className={`transition-opacity duration-500 ease-out ${className}`}>{children}</div>;
}
