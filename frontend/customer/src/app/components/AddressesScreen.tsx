import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, Plus, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addressesApi, Address } from "../../api/client";
import { LoadingBubble } from "./LoadingBubble";

export function AddressesScreen() {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: "home", full_name: "", phone: "", address_line1: "", address_line2: "",
    city: "", state: "", postal_code: "", is_default: false,
  });

  const load = () => {
    addressesApi.list().then((res) => {
      setAddresses(Array.isArray(res) ? res : (res as { results: Address[] }).results || []);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addressesApi.create(form);
      toast.success("Address added");
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await addressesApi.delete(id);
      toast.success("Address removed");
      load();
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (loading) return <LoadingBubble message="Loading addresses..." />;

  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient page-header-band !pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <h1 className="text-white text-2xl font-bold">Saved Addresses</h1>
          </div>
          <button onClick={() => setShowForm(true)} className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Plus className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      <div className="px-6 py-4 space-y-3">
        {addresses.map((addr) => (
          <motion.div key={addr.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary mt-1" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold capitalize">{addr.label}</span>
                  {addr.is_default && <span className="text-xs bg-secondary text-primary px-2 py-0.5 rounded-full">Default</span>}
                </div>
                <p className="text-sm text-gray-600">{addr.full_name}</p>
                <p className="text-sm text-gray-600">{addr.address_line1}, {addr.city}, {addr.state} {addr.postal_code}</p>
              </div>
              <button onClick={() => handleDelete(addr.id)} className="text-red-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <form onSubmit={handleCreate} className="bg-white rounded-t-3xl p-6 w-full max-h-[80vh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">Add New Address</h3>
            {[
              { key: "full_name", label: "Full Name" }, { key: "phone", label: "Phone" },
              { key: "address_line1", label: "Address Line 1" }, { key: "address_line2", label: "Address Line 2" },
              { key: "city", label: "City" }, { key: "state", label: "State" }, { key: "postal_code", label: "Postal Code" },
            ].map(({ key, label }) => (
              <input key={key} required={key !== "address_line2"} placeholder={label}
                value={form[key as keyof typeof form] as string}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="w-full mb-3 rounded-xl px-4 py-3 border border-gray-200 outline-none" />
            ))}
            <label className="flex items-center gap-2 mb-4">
              <input type="checkbox" checked={form.is_default} onChange={(e) => setForm((f) => ({ ...f, is_default: e.target.checked }))} />
              Set as default
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 rounded-xl border border-gray-200">Cancel</button>
              <button type="submit" className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
