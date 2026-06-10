import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Droplet } from "lucide-react";

export function SplashScreen() {
  const navigate = useNavigate();
  const [bubbles] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 3,
      size: 16 + Math.random() * 44,
    }))
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const token = localStorage.getItem("access_token");
      if (token) {
        navigate("/app");
      } else {
        navigate("/onboarding");
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(145deg, #993C1D 0%, #FF6B35 55%, #FFB088 100%)" }}
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-80 h-80 rounded-full opacity-30"
          style={{ background: "radial-gradient(circle, #fde68a 0%, transparent 70%)" }} />
      </div>

      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute rounded-full border border-white/40"
          style={{
            left: `${bubble.left}%`,
            bottom: -60,
            width: bubble.size,
            height: bubble.size,
            background: "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.35), rgba(255,200,100,0.15))",
            backdropFilter: "blur(2px)",
          }}
          animate={{
            y: [-60, -window.innerHeight - 120],
            x: [0, Math.sin(bubble.id * 1.2) * 60],
            opacity: [0, 0.9, 0],
            scale: [0.8, 1.1, 0.9],
          }}
          transition={{
            duration: bubble.duration,
            delay: bubble.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.9, type: "spring", bounce: 0.5 }}
        className="relative z-10"
      >
        <div className="w-28 h-28 bg-white rounded-[36px] flex items-center justify-center shadow-2xl"
          style={{ boxShadow: "0 0 60px rgba(251,191,36,0.5), 0 20px 40px rgba(0,0,0,0.3)" }}
        >
          <Droplet className="w-16 h-16 text-primary" fill="#FF6B35" />
        </div>
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -inset-4 rounded-[48px] border-2 border-white/30"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7 }}
        className="mt-8 text-center relative z-10"
      >
        <h1 className="text-5xl font-extrabold text-white mb-2 tracking-tight"
          style={{ textShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
        >
          Rinse &amp; Rise
        </h1>
        <p className="text-white/90 text-lg tracking-widest uppercase font-medium">
          Rinse. Rise. Repeat.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute bottom-20 flex gap-3"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-3 h-3 rounded-full"
            style={{ background: i === 1 ? "#FF6B35" : "rgba(255,255,255,0.7)" }}
            animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </motion.div>
    </div>
  );
}
