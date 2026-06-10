import { MessageCircle } from "lucide-react";
import { motion } from "motion/react";

const WHATSAPP_URL = "https://wa.me/919876543210?text=Hi%20Rinse%20%26%20Rise%2C%20I%20need%20help%20with%20my%20order";

export function WhatsAppSupportFab() {
  return (
    <motion.a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with support on WhatsApp"
      title="Support"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, type: "spring", bounce: 0.35 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className="support-fab touch-manipulation"
    >
      <MessageCircle className="w-6 h-6 text-white" strokeWidth={2} />
    </motion.a>
  );
}
