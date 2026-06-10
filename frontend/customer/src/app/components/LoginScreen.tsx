import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { motion } from "motion/react";
import { Droplet, Phone } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { loginWithOtp, clearError } from "../../store/slices/authSlice";
import { authApi } from "../../api/client";
import { LoadingBubble } from "./LoadingBubble";

export function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);

  const handleSendOtp = async () => {
    if (phoneNumber.length !== 10) return;
    setSending(true);
    try {
      const res = await authApi.sendOtp(phoneNumber) as { message: string; otp?: string };
      setShowOtp(true);
      toast.success(res.message);
      if (res.otp) toast.info(`Dev OTP: ${res.otp}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) return;
    dispatch(clearError());
    try {
      await dispatch(loginWithOtp({ phone: phoneNumber, otp })).unwrap();
      toast.success("Welcome to Rinse & Rise!");
      navigate("/app");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid OTP");
    }
  };

  if (loading) return <LoadingBubble fullScreen message="Signing in..." />;

  return (
    <div className="h-screen w-full hero-gradient flex flex-col relative overflow-hidden">
      <div className="pt-12 sm:pt-16 pb-6 sm:pb-8 px-4 sm:px-6 text-center page-container max-w-lg mx-auto">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl"
        >
          <Droplet className="w-12 h-12 text-primary" fill="#FF6B35" />
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-3xl font-bold text-white mb-2">Welcome Back</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="text-white/80">Rinse. Rise. Repeat.</motion.p>
      </div>

      <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="flex-1 bg-white rounded-t-[32px] sm:rounded-t-[40px] px-4 sm:px-6 pt-8 max-w-lg mx-auto w-full">
        {!showOtp ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-gray-600 mb-2">Mobile Number</label>
              <div className="flex items-center gap-3 bg-secondary rounded-2xl px-4 py-4 border-2 border-border focus-within:border-primary transition-colors">
                <Phone className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600">+91</span>
                <input type="tel" maxLength={10} value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter mobile number" className="flex-1 bg-transparent outline-none" />
              </div>
            </div>
            <motion.button whileTap={{ scale: 0.95 }} onClick={handleSendOtp}
              disabled={phoneNumber.length !== 10 || sending}
              className="w-full btn-primary py-4 disabled:opacity-50">
              {sending ? "Sending..." : "Send OTP"}
            </motion.button>
            <div className="text-center space-y-2">
              <Link to="/register" className="text-primary hover:underline text-sm block font-medium">Create an account</Link>
              <Link to="/forgot-password" className="text-gray-500 hover:underline text-sm block">Forgot password?</Link>
              <button onClick={() => navigate("/admin/login")} className="text-gray-400 hover:underline text-xs block mx-auto">
                Admin Login
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-gray-600 mb-2">Enter OTP</label>
              <p className="text-sm text-gray-500 mb-4">Sent to +91 {phoneNumber}</p>
              <input type="tel" maxLength={6} value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit OTP"
                className="w-full bg-secondary rounded-2xl px-4 py-4 border-2 border-border focus:border-primary transition-colors outline-none text-center text-2xl tracking-widest" />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <motion.button whileTap={{ scale: 0.95 }} onClick={handleVerifyOtp} disabled={otp.length !== 6}
              className="w-full btn-primary py-4 disabled:opacity-50">
              Verify & Continue
            </motion.button>
            <button onClick={() => setShowOtp(false)} className="w-full text-center text-primary hover:underline font-medium">
              Change Number
            </button>
          </div>
        )}
        <p className="text-center text-xs text-gray-500 mt-8">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </motion.div>
    </div>
  );
}
