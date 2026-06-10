import { useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { ArrowLeft, Bell } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchNotifications, markNotificationRead } from "../../store/slices/notificationsSlice";
import { LoadingBubble } from "./LoadingBubble";

export function NotificationsScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { list, loading } = useAppSelector((s) => s.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleRead = (id: number) => {
    dispatch(markNotificationRead(id));
  };

  if (loading && list.length === 0) return <LoadingBubble message="Loading notifications..." />;

  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient page-header-band !pb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-white text-2xl font-bold">Notifications</h1>
        </div>
      </div>
      <div className="px-6 py-4 space-y-3">
        {list.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No notifications yet</p>
          </div>
        ) : (
          list.map((n) => (
            <motion.div key={n.id} whileTap={{ scale: 0.98 }} onClick={() => handleRead(n.id)}
              className={`bg-white rounded-2xl p-5 shadow-sm border ${n.is_read ? "border-gray-100" : "border-primary/30 bg-secondary/50"}`}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{n.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
