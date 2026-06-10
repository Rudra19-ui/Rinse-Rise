import { motion } from "motion/react";
import { Gift, Share2, Copy, Users, Award, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const referralStats = [
  { label: "Friends Invited", value: "12", icon: Users },
  { label: "Rewards Earned", value: "₹1,800", icon: Award },
  { label: "Success Rate", value: "75%", icon: CheckCircle2 },
];

const referralHistory = [
  { name: "Emma Wilson", status: "Completed", reward: 150, date: "Jun 5, 2026" },
  { name: "Michael Brown", status: "Completed", reward: 150, date: "Jun 3, 2026" },
  { name: "Sarah Davis", status: "Pending", reward: 150, date: "Jun 1, 2026" },
];

export function ReferralScreen() {
  const referralCode = "RISE-SJ2026";

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode);
    toast.success("Referral code copied!");
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Rinse & Rise",
        text: `Get ₹150 off on your first order! Use my referral code: ${referralCode}`,
        url: "https://rinseandrise.app",
      });
    } else {
      toast.success("Share feature opened!");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px]">
        <h1 className="text-white text-2xl font-bold mb-2 tracking-tight">Refer & Earn</h1>
        <p className="text-white/80 text-sm">Invite friends and earn rewards together</p>
      </div>

      <div className="page-content max-w-6xl -mt-6 pb-6">
        {/* Loyalty progress */}
        <div className="premium-card p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-foreground">Loyalty Rewards</p>
            <span className="text-primary font-bold">2,450 pts</span>
          </div>
          <div className="h-2.5 bg-secondary rounded-full overflow-hidden mb-2">
            <div className="h-full bg-primary rounded-full w-[65%]" />
          </div>
          <p className="text-xs text-muted-foreground">550 points to next reward tier</p>
        </div>

        <div className="premium-card p-6 mb-6 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-primary/10 to-primary/10 rounded-full" />
          <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-gradient-to-br from-primary/10 to-primary/10 rounded-full" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 hero-gradient rounded-2xl flex items-center justify-center">
                <Gift className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">Get ₹150 Each</p>
                <p className="text-sm text-gray-500">You and your friend both get ₹150</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-secondary to-secondary rounded-xl p-4 mb-4">
              <p className="text-sm text-gray-600 mb-2">Your Referral Code</p>
              <div className="flex items-center gap-3">
                <p className="text-2xl font-bold text-primary tracking-wide flex-1">{referralCode}</p>
                <button
                  onClick={handleCopy}
                  className="w-10 h-10 bg-white rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  <Copy className="w-5 h-5 text-primary" />
                </button>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleShare}
              className="w-full btn-primary text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2 shadow-lg"
            >
              <Share2 className="w-5 h-5" />
              Share with Friends
            </motion.button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {referralStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="premium-card p-4 text-center"
              >
                <div className="w-10 h-10 hero-gradient rounded-xl flex items-center justify-center mx-auto mb-2">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* How It Works */}
        <div className="premium-card p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">How It Works</h3>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-8 h-8 hero-gradient rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                1
              </div>
              <div>
                <p className="font-medium text-gray-900 mb-1">Share Your Code</p>
                <p className="text-sm text-gray-600">Send your unique referral code to friends</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 hero-gradient rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                2
              </div>
              <div>
                <p className="font-medium text-gray-900 mb-1">Friend Places Order</p>
                <p className="text-sm text-gray-600">They use your code on their first order</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 hero-gradient rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                3
              </div>
              <div>
                <p className="font-medium text-gray-900 mb-1">Both Get Rewarded</p>
                <p className="text-sm text-gray-600">You both receive ₹150 in your wallets</p>
              </div>
            </div>
          </div>
        </div>

        {/* Referral History */}
        <div className="premium-card p-6">
          <h3 className="section-title mb-4">Referral History</h3>
          <div className="space-y-3">
            {referralHistory.map((referral, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 hero-gradient rounded-full flex items-center justify-center text-white font-semibold">
                    {referral.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{referral.name}</p>
                    <p className="text-xs text-gray-500">{referral.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${referral.status === "Completed" ? "text-green-600" : "text-amber-600"}`}>
                    {referral.status === "Completed" ? `+₹${referral.reward}` : "Pending"}
                  </p>
                  <p className="text-xs text-gray-500">{referral.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
