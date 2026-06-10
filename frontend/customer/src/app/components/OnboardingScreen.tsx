import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, MapPin, Clock, Sparkles, Truck } from "lucide-react";

const slides = [
  {
    icon: MapPin,
    title: "Pickup from Home",
    description: "We collect your laundry right from your doorstep at your convenience",
    color: "from-orange-600 to-orange-500",
  },
  {
    icon: Clock,
    title: "Real-time Tracking",
    description: "Track your order in real-time from pickup to delivery with live updates",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Sparkles,
    title: "Premium Services",
    description: "Professional dry cleaning, ironing, and premium fabric care services",
    color: "from-orange-700 to-red-600",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Get your fresh, clean laundry delivered back in 24-48 hours",
    color: "from-amber-400 to-orange-400",
  },
];

export function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigate("/login");
    }
  };

  const handleSkip = () => {
    navigate("/login");
  };

  const CurrentIcon = slides[currentSlide].icon;

  return (
    <div className="h-screen w-full bg-white flex flex-col relative overflow-hidden">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slides[currentSlide].color} transition-all duration-500`} />
      
      {/* Skip Button */}
      <div className="relative z-10 pt-6 px-6 flex justify-end">
        <button
          onClick={handleSkip}
          className="text-white/90 hover:text-white transition-colors px-4 py-2"
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
              className="w-32 h-32 bg-white/20 backdrop-blur-md rounded-[40px] flex items-center justify-center mx-auto mb-8 border border-white/30 shadow-2xl"
            >
              <CurrentIcon className="w-16 h-16 text-white" strokeWidth={1.5} />
            </motion.div>

            {/* Title */}
            <h2 className="text-4xl font-bold text-white mb-4">
              {slides[currentSlide].title}
            </h2>

            {/* Description */}
            <p className="text-white/90 text-lg leading-relaxed max-w-sm mx-auto">
              {slides[currentSlide].description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Section */}
      <div className="relative z-10 pb-8 px-6">
        {/* Pagination Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "w-8 bg-white"
                  : "w-2 bg-white/40"
              }`}
            />
          ))}
        </div>

        {/* Next Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          className="w-full bg-white text-primary rounded-2xl py-4 px-6 flex items-center justify-center gap-2 shadow-lg"
        >
          <span className="font-semibold text-lg">
            {currentSlide === slides.length - 1 ? "Get Started" : "Next"}
          </span>
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
}
