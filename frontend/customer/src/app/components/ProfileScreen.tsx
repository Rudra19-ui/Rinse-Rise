import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { MapPin, CreditCard, Bell, HelpCircle, Star, FileText, Shield, LogOut, ChevronRight, Gift } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logoutUser } from "../../store/slices/authSlice";
import { fetchOrders } from "../../store/slices/ordersSlice";
import { fetchNotifications } from "../../store/slices/notificationsSlice";

export function ProfileScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { list: orders } = useAppSelector((s) => s.orders);
  const { unreadCount } = useAppSelector((s) => s.notifications);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success("Logged out");
    navigate("/login");
  };

  const initials = user ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || user.username[0]}`.toUpperCase() : "?";
  const menuItems = [
    { section: "Account", items: [
      { icon: MapPin, label: "Saved Addresses", path: "/app/addresses" },
      { icon: CreditCard, label: "Payment Methods", path: "/app/wallet" },
      { icon: Bell, label: "Notifications", path: "/app/notifications", badge: unreadCount || undefined },
    ]},
    { section: "Rewards", items: [
      { icon: Gift, label: "Refer & Earn", path: "/app/referral" },
      { icon: Star, label: "Loyalty Points", path: "/app/profile", badge: user?.loyalty_points?.toString() },
    ]},
    { section: "Support", items: [
      { icon: HelpCircle, label: "Help & Support", path: "/app/support" },
      { icon: FileText, label: "Terms & Conditions", path: "/app/support" },
      { icon: Shield, label: "Privacy Policy", path: "/app/support" },
    ]},
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px]">
        <div className="page-container max-w-6xl !px-0">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-white text-3xl font-bold border border-white/30 overflow-hidden shrink-0">
            {user?.profile_photo ? <img src={user.profile_photo} alt="" className="w-full h-full object-cover" loading="lazy" /> : initials}
          </div>
          <div className="min-w-0">
            <h1 className="text-white text-fluid-2xl font-bold break-words">{user?.first_name} {user?.last_name}</h1>
            <p className="text-white/80 text-sm truncate">{user?.email}</p>
            <p className="text-white/80 text-sm">+91 {user?.phone}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 max-w-xl sm:max-w-none">
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30 text-center">
            <p className="text-2xl font-bold text-white mb-1">{user?.total_orders || 0}</p>
            <p className="text-xs text-white/80">Orders</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30 text-center">
            <p className="text-2xl font-bold text-white mb-1">₹{user?.wallet_balance || "0"}</p>
            <p className="text-xs text-white/80">Wallet</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30 text-center">
            <p className="text-2xl font-bold text-white mb-1">{user?.loyalty_points || 0}</p>
            <p className="text-xs text-white/80">Points</p>
          </div>
        </div>
        </div>
      </div>

      <div className="page-content max-w-6xl pb-6">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
        <div className="premium-card p-5 md:p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Order History</h3>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 5).map((order) => (
                <motion.div key={order.order_number} whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/app/order/${order.order_number}`)}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer">
                  <div>
                    <p className="font-semibold">Order #{order.order_number}</p>
                    <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{order.total_amount}</p>
                    <p className={`text-xs ${order.status === "delivered" ? "text-green-600" : "text-primary"}`}>
                      {order.status.replace(/_/g, " ")}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
        </div>

        <div className="space-y-4 lg:col-span-1">
        {menuItems.map((section, i) => (
          <div key={i} className="premium-card p-5">
            <h3 className="font-semibold text-gray-900 mb-4">{section.section}</h3>
            <div className="space-y-1">
              {section.items.map((item, j) => {
                const Icon = item.icon;
                return (
                  <motion.button key={j} type="button" whileTap={{ scale: 0.98 }} onClick={() => item.path && navigate(item.path)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-secondary/50 min-h-[52px] touch-manipulation">
                    <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="flex-1 text-left font-medium min-w-0 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="bg-primary text-white text-xs font-semibold px-2 py-1 rounded-full shrink-0">{item.badge}</span>
                    )}
                    <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}

        <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={handleLogout}
          className="w-full bg-white border-2 border-red-200 text-red-600 rounded-2xl p-5 font-semibold flex items-center justify-center gap-3 min-h-[52px]">
          <LogOut className="w-5 h-5" /> Logout
        </motion.button>
        <p className="text-center text-xs text-gray-400 mt-6 hidden lg:block">Rinse & Rise v1.0.0</p>
        </div>
        </div>
        <p className="text-center text-xs text-gray-400 mt-6 lg:hidden">Rinse & Rise v1.0.0 • Rinse. Rise. Repeat.</p>
      </div>
    </div>
  );
}
