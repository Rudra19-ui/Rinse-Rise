import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "../../store/hooks";
import { registerUser } from "../../store/slices/authSlice";

export function RegisterScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({
    username: "", email: "", password: "", password_confirm: "",
    first_name: "", last_name: "", phone: "", referral_code: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phone = form.phone.replace(/\D/g, "");
    if (phone.length !== 10) {
      setError("Phone: Enter a valid 10-digit phone number.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password: Must be at least 8 characters.");
      return;
    }
    if (form.password !== form.password_confirm) {
      setError("Confirm password: Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await dispatch(registerUser({ ...form, phone })).unwrap();
      toast.success("Account created!");
      navigate("/app");
    } catch (err) {
      const message = typeof err === "string" ? err : "Registration failed";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const update = (field: string, value: string) => {
    setError(null);
    setForm((f) => ({ ...f, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background w-full">
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px] max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-white text-2xl font-bold">Create Account</h1>
        </div>
        <p className="text-white/80 text-sm">Join Rinse & Rise for premium laundry care</p>
      </div>
      <form onSubmit={handleSubmit} className="page-content max-w-2xl mx-auto space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3" role="alert">
            {error}
          </div>
        )}
        {[
          { key: "first_name", label: "First Name", type: "text", minLen: 1 },
          { key: "last_name", label: "Last Name", type: "text", minLen: 1 },
          { key: "username", label: "Username", type: "text", minLen: 3 },
          { key: "email", label: "Email", type: "email", minLen: 1 },
          { key: "phone", label: "Phone (10 digits)", type: "tel", minLen: 10, maxLen: 10 },
          { key: "password", label: "Password (min 8 characters)", type: "password", minLen: 8 },
          { key: "password_confirm", label: "Confirm Password", type: "password", minLen: 8 },
          { key: "referral_code", label: "Referral Code (optional)", type: "text", optional: true },
        ].map(({ key, label, type, minLen, maxLen, optional }) => (
          <div key={key}>
            <label className="block text-sm text-muted-foreground mb-1 font-medium">{label}</label>
            <input
              type={type}
              required={!optional}
              minLength={minLen}
              maxLength={maxLen}
              value={form[key as keyof typeof form]}
              onChange={(e) => {
                const val = key === "phone"
                  ? e.target.value.replace(/\D/g, "").slice(0, 10)
                  : e.target.value;
                update(key, val);
              }}
              className="w-full bg-white rounded-xl px-4 py-3 border border-border outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        ))}
        <motion.button whileTap={{ scale: 0.95 }} type="submit" disabled={loading}
          className="w-full btn-primary py-4 font-semibold disabled:opacity-50">
          {loading ? "Creating..." : "Register"}
        </motion.button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary font-medium">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
