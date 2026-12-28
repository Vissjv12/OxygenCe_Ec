import { MessageCircle } from "lucide-react";

export default function AdminWhatsappPlaceholderPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
        <MessageCircle className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-oxy-title">Mi WhatsApp</h1>
      <p className="mx-auto max-w-md text-sm text-oxy-body">
        Aquí configurarás tu número de Ecuador, el botón flotante y el mensaje automático con vista
        previa en vivo (siguiente fase: Fase 2).
      </p>
    </div>
  );
}
