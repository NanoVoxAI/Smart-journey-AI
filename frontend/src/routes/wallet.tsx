import { createFileRoute } from "@tanstack/react-router";
import { Plus, ArrowUpRight, ArrowDownLeft, CreditCard } from "lucide-react";
import { useWallet } from "@/lib/store";
import { useState } from "react";

export const Route = createFileRoute("/wallet")({
  component: WalletPage,
});

const TXN = [
  { type: "out", title: "Train · Shatabdi Express", date: "Jun 15", amount: 1250 },
  { type: "in", title: "Wallet Top-up · UPI", date: "Jun 14", amount: 5000 },
  { type: "out", title: "Cab · Ola Mini", date: "Jun 14", amount: 240 },
  { type: "out", title: "Onboard Food", date: "Jun 13", amount: 380 },
  { type: "in", title: "Refund · Cancelled bus", date: "Jun 10", amount: 890 },
];

function WalletPage() {
  const { balance, setBalance } = useWallet();
  const [amount, setAmount] = useState(1000);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl gradient-hero p-6 text-primary-foreground shadow-glow relative overflow-hidden">
        <div className="absolute -right-10 -top-10 size-44 rounded-full bg-white/10 blur-3xl" />
        <div className="text-xs uppercase tracking-widest opacity-90 flex items-center gap-2">
          <CreditCard className="size-4" /> Journey Wallet
        </div>
        <div className="mt-2 text-4xl font-bold tabular-nums">₹{balance.toLocaleString("en-IN")}</div>
        <div className="text-sm opacity-80 mt-1">Available balance</div>
        <div className="mt-5 flex items-center gap-2 flex-wrap">
          {[500, 1000, 2000, 5000].map((v) => (
            <button
              key={v}
              onClick={() => setAmount(v)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur ${
                amount === v ? "bg-white text-primary" : "bg-white/15 hover:bg-white/25"
              }`}
            >
              ₹{v}
            </button>
          ))}
          <button
            onClick={() => setBalance(balance + amount)}
            className="ml-auto px-4 py-2 rounded-xl bg-white text-primary text-sm font-semibold flex items-center gap-1"
          >
            <Plus className="size-4" /> Add ₹{amount}
          </button>
        </div>
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <h2 className="font-semibold mb-4">Recent Activity</h2>
        <div className="divide-y divide-border">
          {TXN.map((t, i) => (
            <div key={i} className="py-3 flex items-center gap-4">
              <div className={`size-10 rounded-xl grid place-items-center ${t.type === "in" ? "bg-success/15 text-success" : "bg-secondary text-foreground"}`}>
                {t.type === "in" ? <ArrowDownLeft className="size-5" /> : <ArrowUpRight className="size-5" />}
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">{t.title}</div>
                <div className="text-xs text-muted-foreground">{t.date}</div>
              </div>
              <div className={`font-semibold tabular-nums ${t.type === "in" ? "text-success" : ""}`}>
                {t.type === "in" ? "+" : "−"}₹{t.amount.toLocaleString("en-IN")}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
