import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, Shirt, Wind, Sparkles, Plus, Minus, Calendar, Clock, MapPin, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchServices, fetchCategories } from "../../store/slices/servicesSlice";
import { createOrder } from "../../store/slices/ordersSlice";
import { addressesApi, Address } from "../../api/client";
import { LoadingBubble } from "./LoadingBubble";

const iconMap: Record<string, typeof Shirt> = {
  wash_fold: Shirt, wash_iron: Wind, dry_cleaning: Sparkles,
};

const TIME_SLOTS = [
  { value: "10:00-12:00", label: "10:00 AM - 12:00 PM" },
  { value: "12:00-14:00", label: "12:00 PM - 2:00 PM" },
  { value: "14:00-16:00", label: "2:00 PM - 4:00 PM" },
  { value: "16:00-18:00", label: "4:00 PM - 6:00 PM" },
];

export function BookLaundryScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { services, categories } = useAppSelector((s) => s.services);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    (location.state as { serviceId?: number })?.serviceId || null
  );
  const [items, setItems] = useState<Record<number, number>>({});
  const [pickupDate, setPickupDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  });
  const [pickupTime, setPickupTime] = useState("10:00-12:00");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [instructions, setInstructions] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showAddressPicker, setShowAddressPicker] = useState(false);

  useEffect(() => {
    dispatch(fetchServices());
    dispatch(fetchCategories());
    addressesApi.list().then((res) => {
      const list = Array.isArray(res) ? res : (res as { results: Address[] }).results || [];
      setAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) setSelectedAddressId(def.id);
    });
  }, [dispatch]);

  useEffect(() => {
    if (services.length && !selectedServiceId) setSelectedServiceId(services[0].id);
  }, [services, selectedServiceId]);

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const totalItems = Object.values(items).reduce((sum, c) => sum + c, 0);
  const servicePrice = parseFloat(selectedService?.price_per_kg || "0");
  const totalPrice = totalItems * servicePrice;
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  const updateCount = (id: number, delta: number) => {
    setItems((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const handleBookNow = async () => {
    if (!selectedServiceId || !selectedAddressId || totalItems === 0) {
      toast.error("Please select service, items, and address");
      return;
    }
    setLoading(true);
    try {
      const orderData = {
        service_id: selectedServiceId,
        address_id: selectedAddressId,
        items: Object.entries(items).filter(([, q]) => q > 0).map(([category_id, quantity]) => ({
          category_id: parseInt(category_id), quantity,
        })),
        pickup_date: pickupDate,
        pickup_time_slot: pickupTime,
        special_instructions: instructions,
        promo_code: promoCode,
        payment_method: paymentMethod,
        is_express: selectedService?.service_type === "express",
      };
      const order = await dispatch(createOrder(orderData)).unwrap() as { order_number: string };
      toast.success("Order placed successfully!");
      navigate(`/app/tracking/${order.order_number}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  if (!services.length) return <LoadingBubble message="Loading services..." />;

  return (
    <div className="min-h-screen bg-background pb-32 md:pb-8">
      <div className="hero-gradient page-header-band !pb-6">
        <div className="page-container !px-0 max-w-6xl flex items-center gap-4">
          <button type="button" onClick={() => navigate(-1)} aria-label="Go back"
            className="w-11 h-11 min-h-[44px] bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30 touch-manipulation">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-white text-fluid-2xl font-bold">Book Laundry</h1>
        </div>
      </div>

      <div className="page-content max-w-6xl pb-4">
        <div className="lg:grid lg:grid-cols-2 lg:gap-6 xl:gap-8">
        <div className="space-y-4">
        <div className="premium-card p-5 md:p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Select Service</h3>
          <div className="space-y-2">
            {services.map((service) => {
              const Icon = iconMap[service.service_type] || Shirt;
              const isSelected = selectedServiceId === service.id;
              return (
                <motion.button key={service.id} whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${isSelected ? "border-primary bg-secondary" : "border-gray-100 bg-gray-50"}`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isSelected ? "hero-gradient" : "bg-gray-200"}`}>
                    <Icon className={`w-6 h-6 ${isSelected ? "text-white" : "text-gray-600"}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-semibold ${isSelected ? "text-primary" : "text-gray-900"}`}>{service.name}</p>
                    <p className="text-sm text-gray-500">₹{service.price_per_kg}/item</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="premium-card p-5 md:p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Add Items</h3>
          <div className="space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between py-2">
                <span className="text-gray-700">{cat.name}</span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => updateCount(cat.id, -1)} disabled={!items[cat.id]}
                    className="w-11 h-11 min-h-[44px] bg-gray-100 rounded-lg flex items-center justify-center disabled:opacity-50 touch-manipulation">
                    <Minus className="w-4 h-4 text-gray-600" />
                  </button>
                  <span className="w-8 text-center font-semibold">{items[cat.id] || 0}</span>
                  <button type="button" onClick={() => updateCount(cat.id, 1)}
                    className="w-11 h-11 min-h-[44px] hero-gradient rounded-lg flex items-center justify-center touch-manipulation">
                    <Plus className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>

        <div className="space-y-4 mt-4 lg:mt-0">
        <div className="premium-card p-5 md:p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Pickup Details</h3>
          <div className="space-y-3">
            <button type="button" onClick={() => setShowDatePicker(!showDatePicker)} className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 min-h-[56px] touch-manipulation">
              <Calendar className="w-5 h-5 text-primary" />
              <div className="flex-1 text-left">
                <p className="text-xs text-gray-500">Pickup Date</p>
                <p className="font-medium">{pickupDate}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            {showDatePicker && (
              <input type="date" value={pickupDate} min={new Date().toISOString().split("T")[0]}
                onChange={(e) => { setPickupDate(e.target.value); setShowDatePicker(false); }}
                className="input-touch w-full rounded-xl px-4 py-3 border border-gray-200" />
            )}
            <button type="button" onClick={() => setShowTimePicker(!showTimePicker)} className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 min-h-[56px] touch-manipulation">
              <Clock className="w-5 h-5 text-primary" />
              <div className="flex-1 text-left">
                <p className="text-xs text-gray-500">Pickup Time</p>
                <p className="font-medium">{TIME_SLOTS.find((t) => t.value === pickupTime)?.label}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            {showTimePicker && (
              <div className="space-y-2">
                {TIME_SLOTS.map((slot) => (
                  <button type="button" key={slot.value} onClick={() => { setPickupTime(slot.value); setShowTimePicker(false); }}
                    className={`w-full p-3 rounded-xl text-left min-h-[44px] ${pickupTime === slot.value ? "bg-secondary text-primary" : "bg-gray-50"}`}>
                    {slot.label}
                  </button>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setShowAddressPicker(!showAddressPicker)} className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 min-h-[56px] touch-manipulation">
              <MapPin className="w-5 h-5 text-primary" />
              <div className="flex-1 text-left">
                <p className="text-xs text-gray-500">Delivery Address</p>
                <p className="font-medium">{selectedAddress ? `${selectedAddress.address_line1}, ${selectedAddress.city}` : "Select address"}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            {showAddressPicker && addresses.map((addr) => (
              <button key={addr.id} onClick={() => { setSelectedAddressId(addr.id); setShowAddressPicker(false); }}
                className={`w-full p-3 rounded-xl text-left ${selectedAddressId === addr.id ? "bg-secondary text-primary" : "bg-gray-50"}`}>
                {addr.address_line1}, {addr.city}
              </button>
            ))}
          </div>
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)}
            placeholder="Special instructions (optional)" rows={2}
            className="input-touch w-full mt-3 rounded-xl px-4 py-3 border border-gray-200 outline-none resize-none text-sm" />
          <input value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            placeholder="Promo code (e.g. RISE30)" className="input-touch w-full mt-3 rounded-xl px-4 py-3 border border-gray-200 outline-none text-sm" />
        </div>

        <div className="premium-card p-5 md:p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Payment Method</h3>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {["cash", "upi", "razorpay"].map((m) => (
              <button type="button" key={m} onClick={() => setPaymentMethod(m)}
                className={`py-3 rounded-xl text-sm font-medium capitalize min-h-[44px] ${paymentMethod === m ? "bg-primary text-white" : "bg-gray-100 text-gray-600"}`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="premium-card p-5 md:p-6">
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-primary">₹{totalPrice}</span>
          </div>
        </div>
        </div>
        </div>
      </div>

      <div className="sticky-action-bar">
        <div className="max-w-6xl mx-auto">
        <motion.button whileTap={{ scale: 0.95 }} onClick={handleBookNow}
          disabled={totalItems === 0 || loading}
          className="w-full btn-primary py-4 font-semibold disabled:opacity-50 min-h-[52px]">
          {loading ? "Booking..." : `Book Now - ₹${totalPrice}`}
        </motion.button>
        </div>
      </div>
    </div>
  );
}
