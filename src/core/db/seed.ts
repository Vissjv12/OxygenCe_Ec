import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { eq } from "drizzle-orm";
import { cerrarPoolDb, ejecutarTransaccionAcid } from "./index";
import {
  categorias,
  configuracionesSitio,
  elementosSeccion,
  lineasProducto,
  necesidadesPiel,
  productoNecesidades,
  productos,
  seccionesSitio,
  usuariosAdmin,
  variantesProducto,
} from "./schema";
import { hashearContrasena } from "@/core/security/password";

async function seed() {
  console.log("Iniciando carga inicial (seed ACID) de OxygenCeuticals Ecuador...");

  await ejecutarTransaccionAcid(async (tx) => {
    // 1. Usuario administrador único (solo si no existe)
    const adminEmail = process.env.ADMIN_SEED_EMAIL ?? "admin@oxygenceuticals-ec.com";
    const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "CambiarEstaClaveSegura123!";
    const adminNombre = process.env.ADMIN_SEED_NAME ?? "Administrador OxygenCeuticals Ecuador";

    const adminExistente = await tx
      .select({ id: usuariosAdmin.id })
      .from(usuariosAdmin)
      .where(eq(usuariosAdmin.correo, adminEmail))
      .limit(1);

    if (adminExistente.length === 0) {
      const hash = await hashearContrasena(adminPassword);
      await tx.insert(usuariosAdmin).values({
        correo: adminEmail,
        contrasenaHash: hash,
        nombre: adminNombre,
      });
    }

    // 2. Categorías reales de OxygenCeuticals traducidas al español
    const listaCategorias = [
      { slug: "limpiadores", nombre: "Limpiadores", ordenVisual: 1 },
      { slug: "exfoliantes", nombre: "Exfoliantes", ordenVisual: 2 },
      { slug: "serums-y-ampollas", nombre: "Sérums y Ampollas", ordenVisual: 3 },
      { slug: "cremas", nombre: "Cremas", ordenVisual: 4 },
      { slug: "mascarillas", nombre: "Mascarillas y Cuerpo", ordenVisual: 5 },
      { slug: "proteccion-solar", nombre: "Protección Solar", ordenVisual: 6 },
      { slug: "kits", nombre: "Kits", ordenVisual: 7 },
      { slug: "herramientas-y-accesorios", nombre: "Herramientas y Accesorios", ordenVisual: 8 },
    ];

    for (const cat of listaCategorias) {
      await tx.insert(categorias).values(cat).onConflictDoNothing({ target: categorias.slug });
    }

    // 3. Líneas oficiales de OxygenCeuticals
    const listaLineas = [
      { slug: "post-care", nombre: "Post Care", ordenVisual: 1 },
      { slug: "ceutisome", nombre: "Ceutisome", ordenVisual: 2 },
      { slug: "skin-barrier", nombre: "Skin Barrier", ordenVisual: 3 },
      { slug: "blue-aura", nombre: "Blue Aura", ordenVisual: 4 },
      { slug: "regenon", nombre: "ReGenon", ordenVisual: 5 },
      { slug: "purifying", nombre: "Purifying", ordenVisual: 6 },
      { slug: "caviar", nombre: "Caviar", ordenVisual: 7 },
      { slug: "i-fill-ceuti-shot", nombre: "i Fill Ceuti-Shot", ordenVisual: 8 },
      { slug: "c-rouse", nombre: "C'Rouse", ordenVisual: 9 },
    ];

    for (const linea of listaLineas) {
      await tx
        .insert(lineasProducto)
        .values(linea)
        .onConflictDoNothing({ target: lineasProducto.slug });
    }

    // 4. Necesidades de piel
    const listaNecesidades = [
      { slug: "post-procedimiento", nombre: "Piel Post-Procedimiento", ordenVisual: 1 },
      { slug: "piel-seca", nombre: "Piel Seca", ordenVisual: 2 },
      { slug: "piel-sensible", nombre: "Piel Sensible", ordenVisual: 3 },
      { slug: "barrera-debilitada", nombre: "Barrera Debilitada", ordenVisual: 4 },
      { slug: "lineas-de-expresion", nombre: "Líneas de Expresión", ordenVisual: 5 },
      { slug: "piel-grasa-imperfecciones", nombre: "Piel Grasa e Imperfecciones", ordenVisual: 6 },
      { slug: "tono-desigual", nombre: "Tono Desigual", ordenVisual: 7 },
    ];

    for (const nec of listaNecesidades) {
      await tx
        .insert(necesidadesPiel)
        .values(nec)
        .onConflictDoNothing({ target: necesidadesPiel.slug });
    }

    // Mapear IDs para insertar productos base reales
    const catsDb = await tx.select().from(categorias);
    const lineasDb = await tx.select().from(lineasProducto);
    const necsDb = await tx.select().from(necesidadesPiel);

    const catPorSlug = new Map(catsDb.map((c) => [c.slug, c.id]));
    const lineaPorSlug = new Map(lineasDb.map((l) => [l.slug, l.id]));
    const necPorSlug = new Map(necsDb.map((n) => [n.slug, n.id]));

    const productosBase = [
      {
        slug: "pore-mask-cleansing-foam",
        sku: "OXY-PM-200",
        nombre: "Pore Mask Cleansing Foam",
        resumenCorto:
          "Espuma limpiadora cremosa de doble acción infundida con oxígeno puro y extractos botánicos calmantes.",
        detalles:
          "Limpiador diario y mascarilla oxigenante que limpia profundamente los poros sin resecar ni alterar la barrera cutánea.",
        beneficios:
          "Limpieza profunda no irritante.\nCalma rojeces y sensibilidad post-procedimiento.\nDeja la piel suave, equilibrada y luminosa.",
        modoUso:
          "Aplicar una capa fina sobre el rostro seco durante 1 minuto como mascarilla o emulsionar directamente con agua tibia y enjuagar.",
        ingredientesClave:
          "Agua de Oxígeno Puro, Ácido Hialurónico, Extracto de Centella Asiática, Pantenol.",
        precioBaseUsd: "45.00",
        esDestacado: true,
        categoriaSlug: "limpiadores",
        lineaSlug: "post-care",
        necesidades: ["post-procedimiento", "piel-grasa-imperfecciones"],
        variantes: [
          { etiqueta: "200ml / 6.76 fl.oz", precioUsd: "45.00", disponible: true, ordenVisual: 1 },
          { etiqueta: "500ml / 16.9 fl.oz", precioUsd: "89.00", disponible: true, ordenVisual: 2 },
          { etiqueta: "30ml / 1 fl.oz", precioUsd: "18.00", disponible: false, ordenVisual: 3 },
        ],
      },
      {
        slug: "moisture-aqua-serum",
        sku: "OXY-MAS-50",
        nombre: "Moisture Aqua Serum",
        resumenCorto:
          "Sérum de hidratación intensiva con ácido hialurónico y micro-aceite de jojoba para equilibrar agua y lípidos.",
        detalles:
          "Sérum ligero de rápida absorción formulado para devolver confort, elasticidad y luminosidad a pieles deshidratadas.",
        beneficios:
          "Hidratación profunda de larga duración.\nSuaviza líneas finas por deshidratación.\nTextura fresca y no comedogénica.",
        modoUso:
          "Aplicar 2 a 3 pulsaciones sobre la piel limpia y tonificada mañana y noche antes de la crema hidratante.",
        ingredientesClave: "Hialuronato de Sodio, Ésteres de Jojoba, Beta-Glucano, Oxígeno Disuelto.",
        precioBaseUsd: "70.00",
        esDestacado: true,
        categoriaSlug: "serums-y-ampollas",
        lineaSlug: "skin-barrier",
        necesidades: ["piel-seca", "barrera-debilitada"],
        variantes: [
          { etiqueta: "50ml / 1.69 fl.oz", precioUsd: "70.00", disponible: true, ordenVisual: 1 },
          { etiqueta: "250ml / 8.45 fl.oz", precioUsd: "185.00", disponible: true, ordenVisual: 2 },
        ],
      },
      {
        slug: "acell-300-fluid",
        sku: "OXY-AC300-50",
        nombre: "Acell-300 Fluid",
        resumenCorto:
          "Fluido restaurador emblemático rico en complejo botánico patentado para piel sensible o comprometida.",
        detalles:
          "Concentrado calmante de uso dermatológico diseñado para fortalecer la barrera cutánea y retener la hidratación.",
        beneficios:
          "Alivia tirantez e irritación al instante.\nRefuerza la barrera cutánea debilitada.\nFórmula acuosa ultraligera.",
        modoUso: "Aplicar de 2 a 3 gotas en rostro y cuello con suaves toques después del tónico.",
        ingredientesClave: "Complejo Botánico Acell-300, Extracto de Polígono, Pantenol, Alantoína.",
        precioBaseUsd: "78.00",
        esDestacado: true,
        categoriaSlug: "serums-y-ampollas",
        lineaSlug: "post-care",
        necesidades: ["post-procedimiento", "piel-sensible", "barrera-debilitada"],
        variantes: [
          { etiqueta: "50ml / 1.69 fl.oz", precioUsd: "78.00", disponible: true, ordenVisual: 1 },
          { etiqueta: "100ml / 3.38 fl.oz", precioUsd: "135.00", disponible: true, ordenVisual: 2 },
        ],
      },
      {
        slug: "ceutisome-pp-mask",
        sku: "OXY-CPP-5",
        nombre: "Ceutisome PP Mask",
        resumenCorto:
          "Mascarilla calmante de grado profesional para enfriar, desinflamar y regenerar la piel tras procedimientos.",
        detalles:
          "Desarrollada con tecnología Ceutisome para transportar péptidos y activos calmantes con alta tolerancia cutánea.",
        beneficios:
          "Efecto refrescante inmediato.\nDisminuye visiblemente el enrojecimiento.\nApta para pieles ultrasensibles.",
        modoUso:
          "Colocar sobre el rostro limpio durante 15 a 20 minutos, retirar y masajear suavemente la esencia restante.",
        ingredientesClave: "Complejo Ceutisome, Péptidos Biomiméticos, Centella Asiática, Ceramidas.",
        precioBaseUsd: "54.00",
        esDestacado: true,
        categoriaSlug: "mascarillas",
        lineaSlug: "ceutisome",
        necesidades: ["post-procedimiento", "piel-sensible"],
        variantes: [
          { etiqueta: "Caja x 5 unidades", precioUsd: "54.00", disponible: true, ordenVisual: 1 },
        ],
      },
      {
        slug: "daily-botanicals-enzyme-peel",
        sku: "OXY-DBEP-100",
        nombre: "Daily Botanicals Enzyme Peel",
        resumenCorto:
          "Exfoliante enzimático suave tipo gommage ideal para renovar la piel sensible sin fricción abrasiva.",
        detalles:
          "Remueve células muertas suavemente mediante enzimas botánicas naturales para una textura más fina y luminosa.",
        beneficios:
          "Renueva la piel sin irritar.\nMejora la absorción de sérums y cremas.\nApto para uso frecuente.",
        modoUso:
          "Aplicar sobre rostro seco, masajear con movimientos circulares suaves por 1 minuto y enjuagar con agua tibia.",
        ingredientesClave: "Papaína, Bromelina, Extracto de Aloe Vera, Alantoína.",
        precioBaseUsd: "49.00",
        esDestacado: false,
        categoriaSlug: "exfoliantes",
        lineaSlug: "purifying",
        necesidades: ["lineas-de-expresion", "tono-desigual"],
        variantes: [
          { etiqueta: "100ml / 3.38 fl.oz", precioUsd: "49.00", disponible: true, ordenVisual: 1 },
        ],
      },
      {
        slug: "leports-sunblock-spf50",
        sku: "OXY-LSB-50",
        nombre: "Leports Sunblock SPF50+",
        resumenCorto:
          "Protector solar dermocosmético de amplio espectro con textura ligera y calmante para uso diario.",
        detalles:
          "Brinda protección UVA/UVB sin dejar residuo blanco pesado ni sensación grasosa, ideal incluso tras tratamientos.",
        beneficios:
          "Alta protección SPF50+ PA++++.\nAcabado sedoso no pegajoso.\nEnriquecido con antioxidantes calmantes.",
        modoUso:
          "Aplicar generosamente 15 minutos antes de la exposición solar y reaplicar cada 3 horas.",
        ingredientesClave: "Filtros UVA/UVB fotoestables, Niacinamida, Adenosina, Té Verde.",
        precioBaseUsd: "42.00",
        esDestacado: false,
        categoriaSlug: "proteccion-solar",
        lineaSlug: "blue-aura",
        necesidades: ["post-procedimiento", "piel-sensible"],
        variantes: [
          { etiqueta: "50ml / 1.69 fl.oz", precioUsd: "42.00", disponible: true, ordenVisual: 1 },
        ],
      },
    ];

    for (const item of productosBase) {
      const catId = catPorSlug.get(item.categoriaSlug);
      if (!catId) continue;

      const existente = await tx
        .select({ id: productos.id })
        .from(productos)
        .where(eq(productos.slug, item.slug))
        .limit(1);

      if (existente.length > 0) continue;

      const [creado] = await tx
        .insert(productos)
        .values({
          slug: item.slug,
          sku: item.sku,
          nombre: item.nombre,
          resumenCorto: item.resumenCorto,
          detalles: item.detalles,
          beneficios: item.beneficios,
          modoUso: item.modoUso,
          ingredientesClave: item.ingredientesClave,
          precioBaseUsd: item.precioBaseUsd,
          esDestacado: item.esDestacado,
          categoriaId: catId,
          lineaId: lineaPorSlug.get(item.lineaSlug) ?? null,
        })
        .returning({ id: productos.id });

      if (!creado) continue;

      if (item.variantes.length > 0) {
        await tx.insert(variantesProducto).values(
          item.variantes.map((v) => ({
            productoId: creado.id,
            ...v,
          }))
        );
      }

      const relNecesidades = item.necesidades
        .map((slug) => necPorSlug.get(slug))
        .filter((id): id is string => Boolean(id));

      if (relNecesidades.length > 0) {
        await tx.insert(productoNecesidades).values(
          relNecesidades.map((necesidadId) => ({
            productoId: creado.id,
            necesidadId,
          }))
        );
      }
    }

    // 5. Secciones dinámicas ON/OFF (incluyendo base para Tratamientos -> Oxygen Ecuador)
    const seccionesBase = [
      {
        clave: "anuncio_superior",
        tipoModulo: "anuncio",
        titulo: "Barra superior de anuncios",
        ubicacion: "inicio",
        habilitada: true,
        ordenVisual: 1,
      },
      {
        clave: "hero",
        tipoModulo: "banner",
        titulo: "Portada principal (Carrusel)",
        ubicacion: "inicio",
        habilitada: true,
        ordenVisual: 2,
      },
      {
        clave: "mas_vendidos",
        tipoModulo: "catalogo",
        titulo: "Más Vendidos",
        subtitulo: "Favoritos dermocosméticos disponibles en Ecuador",
        ubicacion: "ambos",
        habilitada: true,
        ordenVisual: 3,
      },
      {
        clave: "colecciones_piel",
        tipoModulo: "grid",
        titulo: "Nuestras Colecciones",
        subtitulo: "Encuentra tu rutina según la necesidad de tu piel",
        ubicacion: "inicio",
        habilitada: true,
        ordenVisual: 4,
      },
      {
        clave: "bento_destacados",
        tipoModulo: "grid",
        titulo: "Destacados Visuales",
        ubicacion: "inicio",
        habilitada: true,
        ordenVisual: 5,
      },
      {
        clave: "tratamientos_ec",
        tipoModulo: "tratamientos",
        titulo: "Tratamientos — Oxygen Ecuador",
        subtitulo: "Protocolos profesionales de oxigenoterapia en Ecuador",
        ubicacion: "ambos",
        habilitada: false,
        ordenVisual: 6,
      },
      {
        clave: "quiz_piel",
        tipoModulo: "quiz",
        titulo: "Descubre tu Rutina Ideal",
        subtitulo: "Quiz de piel personalizado según tu edad, necesidades y clima en Ecuador",
        ubicacion: "ambos",
        habilitada: true,
        ordenVisual: 7,
      },
      {
        clave: "nosotros",
        tipoModulo: "banner",
        titulo: "Nosotros",
        subtitulo: "Respaldo clínico dermocosmético de Corea del Sur",
        ubicacion: "ambos",
        habilitada: true,
        ordenVisual: 8,
      },
    ];

    for (const sec of seccionesBase) {
      await tx
        .insert(seccionesSitio)
        .values(sec)
        .onConflictDoNothing({ target: seccionesSitio.clave });
    }

    // Elemento de ejemplo listo en Tratamientos -> Oxygen Ecuador
    const [secTratamientos] = await tx
      .select({ id: seccionesSitio.id })
      .from(seccionesSitio)
      .where(eq(seccionesSitio.clave, "tratamientos_ec"))
      .limit(1);

    if (secTratamientos) {
      const elems = await tx
        .select({ id: elementosSeccion.id })
        .from(elementosSeccion)
        .where(eq(elementosSeccion.seccionId, secTratamientos.id))
        .limit(1);

      if (elems.length === 0) {
        await tx.insert(elementosSeccion).values({
          seccionId: secTratamientos.id,
          slug: "terapia-de-oxigeno-ecuador",
          titulo: "Terapia de Oxígeno & Recuperación Facial",
          subtitulo: "Oxygen Ecuador",
          descripcion:
            "Sesiones personalizadas de infusión de oxígeno puro combinadas con ampollas dermocosméticas OxygenCeuticals para hidratación profunda y calma inmediata.",
          textoBoton: "Consultar tratamiento por WhatsApp",
          tipoRedireccion: "whatsapp",
          urlDestino: "Hola, quisiera más información sobre los tratamientos de Oxygen Ecuador.",
          ordenVisual: 1,
        });
      }
    }

    // 6. Configuraciones globales (WhatsApp, anuncio, redes y contacto Ecuador)
    const configsBase = [
      { clave: "whatsapp_numero", grupo: "whatsapp", valor: "+593990000000" },
      {
        clave: "whatsapp_plantilla_producto",
        grupo: "whatsapp",
        valor:
          "Hola, estoy interesado en {producto} ({presentacion}) de ${precio} USD. ¿Tienen disponibilidad en Ecuador?",
      },
      { clave: "whatsapp_boton_flotante", grupo: "whatsapp", valor: "true" },
      {
        clave: "anuncio_texto",
        grupo: "anuncio",
        valor: "Envíos a todo el Ecuador · Asesoría dermocosmética directa por WhatsApp",
      },
      { clave: "contacto_ubicacion", grupo: "contacto", valor: "Quito, Ecuador · Envíos a todo el país" },
      { clave: "contacto_correo", grupo: "contacto", valor: "ventas@oxygenceuticals-ec.com" },
      { clave: "contacto_horario", grupo: "contacto", valor: "Lunes a Sábado · 9:00 a 18:00" },
      { clave: "red_instagram", grupo: "redes", valor: "" },
      { clave: "red_facebook", grupo: "redes", valor: "" },
      { clave: "red_tiktok", grupo: "redes", valor: "" },
      { clave: "red_youtube", grupo: "redes", valor: "" },
      { clave: "marca_tagline", grupo: "marca", valor: "breathe life into your skin · Ecuador" },
    ];

    for (const cfg of configsBase) {
      await tx
        .insert(configuracionesSitio)
        .values(cfg)
        .onConflictDoNothing({ target: configuracionesSitio.clave });
    }
  });

  console.log("Seed completado con éxito.");
}

seed()
  .catch((err) => {
    console.error("Error ejecutando seed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cerrarPoolDb();
  });
