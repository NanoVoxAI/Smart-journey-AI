import { Link, useLocation } from "@tanstack/react-router";
import { Home, Map, Utensils, Wallet, User, Moon, Sun, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { useTheme } from "@/lib/theme";
import { useWallet } from "@/lib/store";

const navItems = [
  { to: "/", label: "Plan", icon: Home },
  { to: "/live", label: "Live", icon: Map },
  { to: "/food", label: "Food", icon: Utensils },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/account", label: "Account", icon: User },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, toggle } = useTheme();
  const { balance } = useWallet();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-9 rounded-xl gradient-hero grid place-items-center shadow-glow">
              <Sparkles className="size-5 text-primary-foreground" />
            </div>
            <div className="leading-tight">
              <div className="font-semibold tracking-tight">Smart Journey</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">AI Travel</div>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/wallet"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-sm font-medium hover:bg-secondary/70 transition"
              aria-label="Wallet balance"
            >
              <Wallet className="size-4 text-primary" />
              <span className="tabular-nums">₹{balance.toLocaleString("en-IN")}</span>
            </Link>
            <button
              onClick={toggle}
              className="size-10 rounded-full grid place-items-center bg-secondary hover:bg-secondary/70 transition"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 pb-28 pt-4">{children}</main>

      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl grid grid-cols-5">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-1 py-3 text-xs transition ${
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className={`size-9 grid place-items-center rounded-xl transition ${active ? "bg-primary/10" : ""}`}>
                  <Icon className="size-5" />
                </div>
                <span className="font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
