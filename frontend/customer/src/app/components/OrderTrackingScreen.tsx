import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import {
  ArrowLeft, CheckCircle2, Package, Sparkles, Wind, Truck, Phone, MapPin,
  Radio, Clock, Droplets, CircleDot,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchTracking } from "../../store/slices/ordersSlice";
import { LoadingBubble } from "./LoadingBubble";

const iconForStatus: Record<string, typeof Package> = {
  placed: Package, pickup_assigned: Truck, picked_up: CheckCircle2,
  washing: Sparkles, dry_cleaning: Sparkles, ironing: Wind,
  quality_check: CheckCircle2, ready_for_delivery: Package,
  out_for_delivery: Truck, delivered: CheckCircle2,
};

const phaseForStatus: Record<string, "pickup" | "cleaning" | "delivery"> = {
  placed: "pickup", pickup_assigned: "pickup", picked_up: "pickup",
  washing: "cleaning", dry_cleaning: "cleaning", ironing: "cleaning", quality_check: "cleaning",
  ready_for_delivery: "delivery", out_for_delivery: "delivery", delivered: "delivery",
};

const phases = [
  { id: "pickup" as const, label: "Pickup", icon: Truck },
  { id: "cleaning" as const, label: "Cleaning", icon: Droplets },
  { id: "delivery" as const, label: "Delivery", icon: Package },
];

export function OrderTrackingScreen() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const dispatch = useAppDispatch();
  const { tracking, loading } = useAppSelector((s) => s.orders);

  useEffect(() => {
    if (orderId) dispatch(fetchTracking(orderId));
  }, [dispatch, orderId]);

  if (loading || !tracking) return <LoadingBubble message="Loading tracking..." />;

  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const lat = tracking.address?.latitude;
  const lng = tracking.address?.longitude;
  const mapUrl = lat && lng && mapsKey
    ? `https://www.google.com/maps/embed/v1/place?key=${mapsKey}&q=${lat},${lng}&zoom=14`
    : null;

  const currentPhase = phaseForStatus[tracking.current_status] || "pickup";
  const phaseIndex = phases.findIndex((p) => p.id === currentPhase);

  return (
    <div className="min-h-screen bg-background pb-6 md:pb-10">
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px] relative overflow-hidden">
        <div className="absolute top-6 right-8 w-12 h-12 rounded-full bg-white/10 animate-float-bubble hidden sm:block" />

        <div className="page-container !px-0 max-w-6xl relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <button type="button" onClick={() => navigate(-1)} aria-label="Go back"
            className="w-11 h-11 min-h-[44px] glass rounded-2xl flex items-center justify-center touch-manipulation">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-white text-fluid-2xl font-bold tracking-tight">Track Order</h1>
            <p className="text-white/80 text-sm truncate">#{orderId}</p>
          </div>
          <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5 shrink-0">
            <Radio className="w-3 h-3 text-white animate-pulse" />
            <span className="text-white text-xs font-semibold">Live</span>
          </div>
        </div>

        <div className="glass rounded-[20px] p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
                <motion.circle cx="40" cy="40" r="34" fill="none" stroke="white" strokeWidth="6"
                  strokeLinecap="round" strokeDasharray={2 * Math.PI * 34}
                  initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - tracking.progress_percent / 100) }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-lg font-bold">{tracking.progress_percent}%</span>
              </div>
            </div>
            <div className="flex-1 min-w-0 text-center sm:text-left w-full">
              <p className="text-white/70 text-xs font-medium uppercase tracking-wide mb-1">Current Status</p>
              <p className="text-white text-fluid-xl font-bold leading-tight break-words">{tracking.current_status_display}</p>
              {tracking.expected_delivery && (
                <p className="text-white/80 text-sm mt-2 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  ETA: {new Date(tracking.expected_delivery).toLocaleString(undefined, {
                    weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          </div>

          {/* Phase indicators */}
          <div className="grid grid-cols-3 gap-2 mt-5 pt-5 border-t border-white/20">
            {phases.map(({ id, label, icon: Icon }, i) => {
              const done = i < phaseIndex;
              const active = i === phaseIndex;
              return (
                <div key={id} className={`text-center rounded-xl py-2 px-1 ${active ? "bg-white/25" : ""}`}>
                  <Icon className={`w-5 h-5 mx-auto mb-1 ${done || active ? "text-white" : "text-white/40"}`} />
                  <p className={`text-[11px] font-semibold ${done || active ? "text-white" : "text-white/50"}`}>{label}</p>
                  {active && <CircleDot className="w-3 h-3 text-white mx-auto mt-0.5 animate-pulse" />}
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </div>

      <div className="page-content max-w-6xl -mt-4 space-y-5">
        <div className="lg:grid lg:grid-cols-2 lg:gap-6 xl:gap-8 lg:items-start">
        <div className="space-y-5">
        {tracking.agent && (
          <div className="premium-card p-5">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-3">Your Agent</p>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white text-lg font-bold shadow-md shadow-primary/25">
                {tracking.agent.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground">{tracking.agent.name}</p>
                <p className="text-sm text-muted-foreground capitalize">{tracking.agent.type}</p>
              </div>
              {tracking.agent.phone && (
                <a href={`tel:${tracking.agent.phone}`} aria-label="Call agent"
                  className="w-12 h-12 bg-[#25D366] rounded-2xl flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-white" />
                </a>
              )}
            </div>
          </div>
        )}

        <div className="premium-card overflow-hidden p-1">
          {mapUrl ? (
            <iframe title="Order location" src={mapUrl} className="w-full h-44 rounded-[18px] border-0" loading="lazy" />
          ) : (
            <div className="h-44 bg-secondary rounded-[18px] flex flex-col items-center justify-center relative">
              <MapPin className="w-10 h-10 text-primary z-10" />
              <p className="text-xs text-muted-foreground mt-2">Live map when location is available</p>
            </div>
          )}
        </div>

        </div>

        <div className="premium-card p-6">
          <h3 className="section-title mb-1">Order Timeline</h3>
          <p className="section-subtitle mb-6">Track every step of your order</p>
          <div className="space-y-0">
            {tracking.timeline.map((step, index) => {
              const Icon = iconForStatus[step.status] || Package;
              const isLast = index === tracking.timeline.length - 1;
              return (
                <div key={step.status} className="flex gap-4 relative">
                  {!isLast && (
                    <div className={`absolute left-[22px] top-11 w-0.5 bottom-0 ${step.completed ? "bg-primary" : "bg-border"}`} />
                  )}
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 z-10 transition-all ${
                    step.completed ? "bg-primary shadow-md shadow-primary/25" : "bg-secondary"
                  } ${step.is_current ? "ring-4 ring-primary/20 scale-105" : ""}`}>
                    <Icon className={`w-5 h-5 ${step.completed ? "text-white" : "text-muted-foreground/50"}`} />
                  </div>
                  <div className={`flex-1 pb-6 min-w-0 ${isLast ? "pb-0" : ""}`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className={`font-semibold break-words ${step.completed || step.is_current ? "text-foreground" : "text-muted-foreground/60"}`}>
                        {step.title}
                      </p>
                      {step.is_current && (
                        <span className="text-[10px] font-bold text-primary bg-secondary px-2 py-0.5 rounded-full shrink-0">Now</span>
                      )}
                    </div>
                    <p className={`text-sm mt-0.5 ${step.completed ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                      {step.description}
                    </p>
                    {step.time && (
                      <p className="text-xs text-primary font-medium mt-1.5">
                        {new Date(step.time).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </div>

        <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate(`/app/order/${orderId}`)}
          className="btn-secondary w-full py-4 mt-2 min-h-[44px]">
          View Order Details
        </motion.button>
      </div>
    </div>
  );
}
