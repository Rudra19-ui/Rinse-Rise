import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import {
  Shirt, Wind, Sparkles, Crown, Zap, MapPin, ChevronRight, Gift, Clock,
  Star, Shield, Truck, RotateCcw, Package, Sparkle, Users, Award, HelpCircle,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchOrders } from "../../store/slices/ordersSlice";
import { fetchServices } from "../../store/slices/servicesSlice";
import { addressesApi, Address } from "../../api/client";
import { LoadingBubble } from "./LoadingBubble";

const iconMap: Record<string, typeof Shirt> = {
  wash_fold: Shirt, wash_iron: Wind, dry_cleaning: Sparkles, premium: Crown, express: Zap,
};

const bookingSteps = [
  { icon: Package, label: "Schedule Pickup", desc: "Book a slot" },
  { icon: Truck, label: "Collection", desc: "We pick up" },
  { icon: Sparkle, label: "Cleaning", desc: "Expert care" },
  { icon: Shield, label: "Delivery", desc: "Fresh & folded" },
];

const trustStats = [
  { value: "4.9", label: "Rating", icon: Star },
  { value: "12k+", label: "Orders", icon: Award },
  { value: "98%", label: "On-time", icon: Clock },
];

const quickActions = [
  { icon: Zap, label: "Quick Book", sub: "Fast pickup", path: "/app/book", variant: "primary" as const },
  { icon: RotateCcw, label: "Repeat Order", sub: "Last service", path: "/app/book", variant: "secondary" as const },
  {
    icon: Truck,
    label: "Track Order",
    sub: "Live updates",
    path: (activeId?: string) => activeId ? `/app/tracking/${activeId}` : "/app/profile",
    variant: "primary" as const,
  },
  { icon: HelpCircle, label: "Support", sub: "We're here to help", path: "/app/support", variant: "secondary" as const },
];

function LaundryEmptyIllustration() {
  return (
    <div className="mx-auto mb-6 w-28 h-28 relative" aria-hidden>
      <div className="absolute inset-0 rounded-full bg-secondary/80" />
      <div className="absolute -top-1 right-2 w-8 h-8 rounded-full bg-primary/15 animate-float-bubble" />
      <div className="absolute bottom-0 left-1 w-6 h-6 rounded-full bg-accent/10 animate-float-bubble" style={{ animationDelay: "0.8s" }} />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <Shirt className="w-12 h-12 text-primary/80" strokeWidth={1.5} />
          <Sparkles className="w-5 h-5 text-accent absolute -top-1 -right-2" />
        </div>
      </div>
    </div>
  );
}

export function HomeScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { list: orders, loading } = useAppSelector((s) => s.orders);
  const { services } = useAppSelector((s) => s.services);
  const [defaultAddress, setDefaultAddress] = useState<Address | null>(null);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchServices());
    addressesApi.list().then((res) => {
      const list = Array.isArray(res) ? res : (res as { results: Address[] }).results || [];
      setDefaultAddress(list.find((a) => a.is_default) || list[0] || null);
    }).catch(() => {});
  }, [dispatch]);

  const recentOrders = orders.slice(0, 3);
  const activeOrder = orders.find((o) => !["delivered", "cancelled"].includes(o.status));
  const displayName = user?.first_name || user?.username || "Guest";
  const loyaltyPoints = user?.loyalty_points || 0;

  if (loading && orders.length === 0) return <LoadingBubble message="Loading your experience..." />;

  const scrollToServices = () => {
    document.getElementById("our-services")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-background bg-bubble-pattern pb-4 md:pb-8">
      {/* Hero */}
      <div className="hero-gradient rounded-b-[24px] md:rounded-b-[32px] page-header-band relative overflow-hidden">
        <div className="absolute top-4 right-6 w-16 h-16 rounded-full bg-white/10 animate-float-bubble hidden sm:block" />
        <div className="absolute bottom-8 left-4 w-10 h-10 rounded-full bg-white/10 animate-float-bubble hidden sm:block" style={{ animationDelay: "1s" }} />

        <div className="page-container relative z-10 !px-0 max-w-6xl">
          <div className="lg:grid lg:grid-cols-2 lg:gap-10 lg:items-start">
            <div className="mb-6 lg:mb-0">
              <p className="text-white/85 text-fluid-sm font-medium mb-1">Welcome back,</p>
              <h1 className="text-white text-fluid-hero font-bold mb-2 tracking-tight break-words">{displayName}</h1>
              <p className="text-white/80 text-fluid-base leading-relaxed max-w-xl">
                Premium laundry care — pickup to delivery, handled with care.
              </p>
            </div>

            <div className="space-y-4">
              {/* Address card */}
              {defaultAddress ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate("/app/addresses")}
                  className="address-premium-card w-full p-4 text-left touch-manipulation"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-accent text-xs font-semibold uppercase tracking-wide mb-0.5">Delivering To</p>
                      <p className="text-foreground font-semibold truncate-safe leading-snug">
                        {defaultAddress.address_line1}, {defaultAddress.city}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
                  </div>
                </motion.button>
              ) : (
                <div className="address-premium-card p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-accent text-xs font-semibold uppercase tracking-wide mb-1">Delivering To</p>
                      <p className="text-foreground font-semibold text-fluid-base">Set your pickup location</p>
                      <p className="text-muted-foreground text-sm mt-1 leading-relaxed">
                        Add an address so we know where to collect and deliver.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/app/addresses")}
                    className="btn-primary w-full py-3 text-sm min-h-[44px]"
                  >
                    Add Address
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate("/app/book")}
                  className="btn-primary py-4 px-4 text-left flex flex-col gap-1 min-h-[72px] w-full"
                >
                  <span className="font-bold text-fluid-base">Book Pickup</span>
                  <span className="text-white/80 text-xs font-normal">Schedule now</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => activeOrder ? navigate(`/app/tracking/${activeOrder.order_number}`) : navigate("/app/profile")}
                  className="bg-white rounded-[20px] py-4 px-4 text-left flex flex-col gap-1 min-h-[72px] w-full touch-manipulation shadow-lg shadow-black/8 border border-white/80"
                >
                  <span className="font-bold text-fluid-base text-foreground">Track Order</span>
                  <span className="text-muted-foreground text-xs font-normal">
                    {activeOrder ? "Live status" : "View history"}
                  </span>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="page-content max-w-6xl space-y-0 -mt-5 md:-mt-6">
        {/* Trust indicators */}
        <div className="section-block">
          <div className="premium-card p-5 md:p-6 grid grid-cols-3 gap-4">
            {trustStats.map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <Icon className="w-5 h-5 text-primary mx-auto mb-1.5" />
                <p className="text-xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="section-block">
          <h2 className="section-title mb-1">Quick Actions</h2>
          <p className="section-subtitle mb-4">Everything you need, one tap away</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {quickActions.map(({ icon: Icon, label, sub, path, variant }) => {
              const resolvedPath = typeof path === "function" ? path(activeOrder?.order_number) : path;
              return (
                <motion.button
                  key={label}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(resolvedPath)}
                  className="quick-action-card p-4 md:p-5 text-left touch-manipulation"
                >
                  <div className={`mb-3 ${variant === "primary" ? "quick-action-icon-primary" : "quick-action-icon-secondary"}`}>
                    <Icon className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <p className="font-semibold text-foreground text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-snug">{sub}</p>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* How it works */}
        <div className="section-block">
          <h2 className="section-title mb-1">How It Works</h2>
          <p className="section-subtitle mb-4">Simple 4-step premium process</p>
          <div className="premium-card p-5 md:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-2 relative">
              <div className="absolute top-5 left-[12%] right-[12%] h-0.5 bg-secondary hidden sm:block -z-0" />
              {bookingSteps.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex flex-col items-center text-center z-10 sm:flex-1">
                  <div className="w-10 h-10 md:w-11 md:h-11 bg-primary rounded-full flex items-center justify-center mb-2 shadow-md shadow-primary/25 shrink-0">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-[11px] sm:text-xs font-semibold text-foreground leading-tight">{label}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Promo */}
        <div className="section-block">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/app/book")}
            className="w-full rounded-[20px] p-5 md:p-6 relative overflow-hidden text-left touch-manipulation"
            style={{ background: "linear-gradient(135deg, #993C1D, #FF6B35)" }}
          >
            <div className="relative z-10 flex items-start gap-4">
              <Gift className="w-10 h-10 text-white shrink-0" />
              <div>
                <h3 className="text-white font-bold text-lg mb-1">Get 30% OFF</h3>
                <p className="text-white/90 text-sm mb-2">First 3 orders · Code <strong>RISE30</strong></p>
                <span className="inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">Limited offer</span>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Loyalty */}
        <div className="section-block">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/app/referral")}
            className="premium-card p-5 md:p-6 flex items-center gap-4 w-full text-left touch-manipulation"
          >
            <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-foreground">Loyalty & Referrals</p>
              <p className="text-sm text-muted-foreground">{loyaltyPoints.toLocaleString()} points earned</p>
            </div>
            <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden shrink-0">
              <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, loyaltyPoints / 20)}%` }} />
            </div>
          </motion.button>
        </div>

        {/* Services */}
        <div id="our-services" className="section-block scroll-mt-24">
          <h2 className="section-title mb-4">Our Services</h2>
          <div className="card-grid-services">
            {services.map((service, index) => {
              const Icon = iconMap[service.service_type] || Shirt;
              return (
                <motion.button
                  key={service.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/app/book", { state: { serviceId: service.id } })}
                  className="premium-card p-5 text-left flex flex-col h-full touch-manipulation"
                >
                  <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center mb-3 shadow-md shadow-primary/20">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-foreground text-sm mb-1">{service.name}</h3>
                  <p className="text-primary font-bold mt-auto">
                    ₹{service.price_per_kg}
                    <span className="text-xs font-normal text-muted-foreground">/item</span>
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Reviews */}
        <div className="section-block">
          <div className="premium-card p-5 md:p-6">
            <div className="flex items-center gap-1 mb-3 flex-wrap">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-4 h-4 text-amber-400 fill-amber-400" />
              ))}
              <span className="text-sm font-bold text-foreground ml-2">4.9</span>
              <span className="text-xs text-muted-foreground">(2,400+ reviews)</span>
            </div>
            <p className="text-sm text-foreground/80 italic leading-relaxed">
              "Best laundry service I've used. Pickup on time, clothes perfectly cleaned. Highly recommend!"
            </p>
            <p className="text-xs text-muted-foreground mt-2 font-medium">— Priya S., Mumbai</p>
          </div>
        </div>

        {/* Recent orders */}
        <div className="section-block pb-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Orders</h2>
            {recentOrders.length > 0 && (
              <button
                type="button"
                onClick={() => navigate("/app/profile")}
                className="text-primary text-sm font-semibold hover:underline min-h-[44px] px-2"
              >
                See All
              </button>
            )}
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty-state-card">
              <LaundryEmptyIllustration />
              <h3 className="text-fluid-xl font-bold text-foreground mb-2">No Orders Yet</h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto mb-6">
                Book your first pickup and enjoy hassle-free laundry service.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => navigate("/app/book")}
                  className="btn-primary flex-1 py-3 px-6 text-sm min-h-[44px]"
                >
                  Book Pickup
                </button>
                <button
                  type="button"
                  onClick={scrollToServices}
                  className="btn-secondary flex-1 py-3 px-6 text-sm min-h-[44px]"
                >
                  View Services
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {recentOrders.map((order) => (
                <motion.button
                  key={order.order_number}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/app/tracking/${order.order_number}`)}
                  className="premium-card p-5 text-left touch-manipulation w-full"
                >
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-foreground truncate">#{order.order_number}</p>
                      <p className="text-sm text-muted-foreground">{order.item_count || 0} items</p>
                    </div>
                    <span className="bg-secondary text-primary text-xs font-semibold px-3 py-1.5 rounded-full capitalize shrink-0">
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${order.progress_percent}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{order.progress_percent}% complete</p>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
