export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <div className="bg-oxy-blue text-white text-center text-sm py-2.5 px-4">
        Envíos a todo el Ecuador · Asesoría dermocosmética directa por WhatsApp
      </div>

      <section className="flex-1 bg-oxy-ice flex items-center justify-center px-6 py-20">
        <div className="max-w-2xl text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-oxy-blue">
            OxygenCeuticals · Ecuador
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-oxy-title leading-tight">
            Breathe life into your skin
          </h1>
          <p className="text-base text-oxy-body leading-relaxed">
            Base arquitectónica modular (Fase 0) inicializada con Next.js, TypeScript, Tailwind CSS
            y esquema relacional ACID + JSONB en PostgreSQL.
          </p>
        </div>
      </section>
    </main>
  );
}
