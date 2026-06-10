import { motion } from "motion/react";
import { MessageCircle, Phone, Mail, HelpCircle, ChevronRight } from "lucide-react";

const faqs = [
  {
    question: "How long does the laundry service take?",
    answer: "Standard service takes 24-48 hours. Express service delivers in 12 hours.",
  },
  {
    question: "What are the pickup timings?",
    answer: "We offer flexible pickup slots from 8 AM to 8 PM, 7 days a week.",
  },
  {
    question: "How is pricing calculated?",
    answer: "Pricing is based on weight (per kg) and service type selected.",
  },
  {
    question: "What if I'm not satisfied with the service?",
    answer: "We offer 100% satisfaction guarantee. Contact us for rewash or refund.",
  },
  {
    question: "Do you handle delicate fabrics?",
    answer: "Yes! We have specialized care for delicate fabrics like silk, wool, and linen.",
  },
];

export function SupportScreen() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px]">
        <h1 className="text-white text-2xl font-bold mb-2">Customer Support</h1>
        <p className="text-white/80 text-sm">We're here to help you 24/7</p>
      </div>

      <div className="page-content max-w-6xl pb-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-3 mb-6">
          <motion.a
            href="https://wa.me/919876543210?text=Hi%20Rinse%20%26%20Rise%2C%20I%20need%20help"
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.98 }}
            className="premium-card p-5 hover:shadow-md transition-shadow block"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#25D366] rounded-2xl flex items-center justify-center">
                <MessageCircle className="w-7 h-7 text-white" fill="white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-foreground mb-1">WhatsApp Support</h3>
                <p className="text-sm text-muted-foreground">Chat with us instantly</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </motion.a>

          <motion.a
            href="tel:+919876543210"
            whileTap={{ scale: 0.98 }}
            className="premium-card p-5 hover:shadow-md transition-shadow block"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center">
                <Phone className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-foreground mb-1">Call Support</h3>
                <p className="text-sm text-muted-foreground">+91 98765 43210</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </motion.a>

          <motion.a
            href="mailto:support@rinseandrise.com"
            whileTap={{ scale: 0.98 }}
            className="premium-card p-5 hover:shadow-md transition-shadow block"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center">
                <Mail className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-foreground mb-1">Email Us</h3>
                <p className="text-sm text-muted-foreground">support@rinseandrise.com</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </motion.a>
        </div>

        {/* Operating Hours */}
        <div className="premium-card p-6 mb-6 shadow-sm">
          <h3 className="section-title mb-4">Operating Hours</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Monday - Friday</span>
              <span className="font-medium text-gray-900">8:00 AM - 8:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Saturday - Sunday</span>
              <span className="font-medium text-gray-900">9:00 AM - 6:00 PM</span>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-green-600">Currently Available</span>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="premium-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-primary" />
            <h3 className="section-title">Help Center</h3>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details key={index} className="group">
                <summary className="cursor-pointer list-none">
                  <div className="flex items-start justify-between py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900 pr-4">{faq.question}</p>
                    <ChevronRight className="w-5 h-5 text-gray-400 transition-transform group-open:rotate-90 flex-shrink-0 mt-0.5" />
                  </div>
                </summary>
                <div className="py-3 text-sm text-gray-600">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
