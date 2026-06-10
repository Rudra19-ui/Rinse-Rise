import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, Download, Shirt, Calendar, MapPin, CreditCard, Star } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchOrder } from "../../store/slices/ordersSlice";
import { paymentsApi, reviewsApi } from "../../api/client";
import { LoadingBubble } from "./LoadingBubble";

export function OrderDetailsScreen() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const dispatch = useAppDispatch();
  const { current: order, loading } = useAppSelector((s) => s.orders);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (orderId) dispatch(fetchOrder(orderId));
  }, [dispatch, orderId]);

  const handleDownloadInvoice = async () => {
    if (!orderId) return;
    try {
      await paymentsApi.downloadInvoice(orderId);
    } catch {
      toast.error("Failed to download invoice");
    }
  };

  const handleSubmitReview = async () => {
    if (!order || !rating) return;
    try {
      await reviewsApi.create((order as { id: number }).id, rating, feedback);
      toast.success("Thank you for your feedback!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review");
    }
  };

  if (loading || !order) return <LoadingBubble message="Loading order..." />;

  const o = order as Record<string, unknown>;
  const items = (o.items as Array<Record<string, unknown>>) || [];
  const service = o.service as Record<string, unknown>;
  const address = o.address as Record<string, unknown>;
  const pickup = o.pickup_schedule as Record<string, unknown>;

  return (
    <div className="min-h-screen bg-background pb-6">
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px]">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-white text-2xl font-bold">Order Details</h1>
            <p className="text-white/80 text-sm">Order #{orderId}</p>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-4">
        <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Order Status</p>
              <p className="text-xl font-bold text-primary">{(o.status as string).replace(/_/g, " ")}</p>
            </div>
            <div className="w-14 h-14 hero-gradient rounded-2xl flex items-center justify-center">
              <Shirt className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500 mb-1">Placed On</p>
              <p className="font-semibold">{new Date(o.created_at as string).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Delivery By</p>
              <p className="font-semibold">{o.expected_delivery ? new Date(o.expected_delivery as string).toLocaleString() : "TBD"}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Service: {service?.name as string}</h3>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id as number} className="flex justify-between items-center">
                <div>
                  <p className="text-gray-900">{item.category_name as string}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity as number}</p>
                </div>
                <p className="font-semibold">₹{item.total_price as string}</p>
              </div>
            ))}
          </div>
        </div>

        {pickup && (
          <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Pickup & Delivery</h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <Calendar className="w-5 h-5 text-primary mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Pickup</p>
                  <p className="font-medium">{pickup.pickup_date as string} • {pickup.time_slot as string}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin className="w-5 h-5 text-primary mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-medium">{address?.address_line1 as string}, {address?.city as string}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Payment Details</h3>
            <button onClick={handleDownloadInvoice} className="text-primary text-sm font-medium flex items-center gap-1">
              <Download className="w-4 h-4" /> Invoice
            </button>
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{o.subtotal as string}</span></div>
            <div className="flex justify-between text-gray-600"><span>Discount</span><span className="text-green-600">-₹{o.discount as string}</span></div>
            <div className="flex justify-between text-gray-600"><span>Tax</span><span>₹{o.tax as string}</span></div>
          </div>
          <div className="flex justify-between items-center border-t pt-4">
            <span className="text-lg font-bold">Total</span>
            <span className="text-2xl font-bold text-primary">₹{o.total_amount as string}</span>
          </div>
        </div>

        {o.status === "delivered" && !o.has_review && (
          <div className="bg-white rounded-2xl p-6 mb-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold mb-4">Rate Your Order</h3>
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setRating(n)}>
                  <Star className={`w-8 h-8 ${n <= rating ? "text-[#fbbf24] fill-[#fbbf24]" : "text-gray-300"}`} />
                </button>
              ))}
            </div>
            <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Share your feedback..."
              className="w-full rounded-xl px-4 py-3 border border-gray-200 outline-none resize-none mb-3" rows={3} />
            <button onClick={handleSubmitReview} disabled={!rating}
              className="w-full bg-primary text-white rounded-xl py-3 font-semibold disabled:opacity-50">
              Submit Review
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/app/support")}
            className="bg-white border-2 border-gray-200 text-gray-900 rounded-2xl py-4 font-semibold">
            Need Help?
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate(`/app/tracking/${orderId}`)}
            className="btn-primary text-white rounded-2xl py-4 font-semibold shadow-lg">
            Track Order
          </motion.button>
        </div>
      </div>
    </div>
  );
}
