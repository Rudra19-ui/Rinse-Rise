import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "../../api/client";

export function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForgot = async () => {
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email) as { message: string; otp?: string };
      toast.success(res.message);
      if (res.otp) toast.info(`Dev OTP: ${res.otp}`);
      setStep("reset");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp, new_password: password, new_password_confirm: confirm });
      toast.success("Password reset! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background w-full page-container max-w-2xl mx-auto py-8">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-primary">
        <ArrowLeft className="w-5 h-5" /> Back
      </button>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reset Password</h1>
      {step === "email" ? (
        <div className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email" className="w-full bg-white rounded-xl px-4 py-3 border border-gray-200 outline-none focus:border-primary" />
          <motion.button whileTap={{ scale: 0.95 }} onClick={handleForgot} disabled={loading || !email}
            className="w-full btn-primary text-white rounded-2xl py-4 font-semibold disabled:opacity-50">
            Send Reset OTP
          </motion.button>
        </div>
      ) : (
        <div className="space-y-4">
          <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" maxLength={6}
            className="w-full bg-white rounded-xl px-4 py-3 border border-gray-200 outline-none" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password"
            className="w-full bg-white rounded-xl px-4 py-3 border border-gray-200 outline-none" />
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm password"
            className="w-full bg-white rounded-xl px-4 py-3 border border-gray-200 outline-none" />
          <motion.button whileTap={{ scale: 0.95 }} onClick={handleReset} disabled={loading}
            className="w-full btn-primary text-white rounded-2xl py-4 font-semibold">
            Reset Password
          </motion.button>
        </div>
      )}
      <Link to="/login" className="block text-center mt-4 text-primary text-sm">Back to login</Link>
    </div>
  );
}
