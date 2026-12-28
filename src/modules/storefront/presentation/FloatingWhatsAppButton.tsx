import { MessageCircle } from "lucide-react";

interface FloatingWhatsAppButtonProps {
  visible: boolean;
  href: string;
}

export function FloatingWhatsAppButton({ visible, href }: FloatingWhatsAppButtonProps) {
  if (!visible || href === "#") return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-[25px] bg-whatsapp px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-whatsapp-dark"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">¿Te asesoramos?</span>
    </a>
  );
}
