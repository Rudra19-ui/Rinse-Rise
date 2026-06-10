import { motion } from "motion/react";
import { Wallet, ArrowUpRight, ArrowDownRight, Plus, CreditCard, Smartphone } from "lucide-react";

const transactions = [
  { id: 1, type: "debit", title: "Order #ORD001", amount: 982, date: "Jun 8, 2026", time: "10:30 AM" },
  { id: 2, type: "credit", title: "Refund - Order #ORD000", amount: 500, date: "Jun 7, 2026", time: "3:45 PM" },
  { id: 3, type: "debit", title: "Order #ORD002", amount: 1250, date: "Jun 6, 2026", time: "2:15 PM" },
  { id: 4, type: "credit", title: "Cashback Reward", amount: 150, date: "Jun 5, 2026", time: "11:00 AM" },
];

const paymentMethods = [
  { id: 1, type: "UPI", name: "Google Pay", icon: Smartphone, last4: "9876" },
  { id: 2, type: "Card", name: "Visa", icon: CreditCard, last4: "4532" },
];

export function WalletScreen() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="hero-gradient page-header-band rounded-b-[24px] md:rounded-b-[32px]">
        <h1 className="text-white text-2xl font-bold mb-6">Wallet & Payments</h1>

        {/* Balance Card */}
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-white/80 text-sm">Wallet Balance</p>
              <p className="text-white text-3xl font-bold">₹2,450</p>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="w-full bg-white text-primary rounded-xl py-3 font-semibold flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Money
          </motion.button>
        </div>
      </div>

      <div className="page-content max-w-6xl pb-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                <ArrowDownRight className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-sm text-gray-500">This Month</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">₹3,450</p>
            <p className="text-xs text-gray-500 mt-1">Total spent</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 text-primary" />
              </div>
              <p className="text-sm text-gray-500">Cashback</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">₹650</p>
            <p className="text-xs text-gray-500 mt-1">Earned</p>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-2xl p-5 mb-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Payment Methods</h3>
            <button className="text-primary text-sm font-medium">Add New</button>
          </div>
          <div className="space-y-3">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <div key={method.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 hero-gradient rounded-xl flex items-center justify-center">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{method.name}</p>
                    <p className="text-sm text-gray-500">{method.type} •••• {method.last4}</p>
                  </div>
                  <input type="radio" name="payment" className="w-5 h-5 text-primary" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    transaction.type === "credit" ? "bg-green-50" : "bg-red-50"
                  }`}>
                    {transaction.type === "credit" ? (
                      <ArrowDownRight className="w-5 h-5 text-green-600" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{transaction.title}</p>
                    <p className="text-xs text-gray-500">{transaction.date} • {transaction.time}</p>
                  </div>
                </div>
                <p className={`font-semibold ${
                  transaction.type === "credit" ? "text-green-600" : "text-red-600"
                }`}>
                  {transaction.type === "credit" ? "+" : "-"}₹{transaction.amount}
                </p>
              </div>
            ))}
          </div>
          <button className="w-full text-center text-primary font-medium mt-4 hover:underline">
            View All Transactions
          </button>
        </div>
      </div>
    </div>
  );
}
