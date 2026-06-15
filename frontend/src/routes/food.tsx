import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Minus, ShoppingBag, Train, Clock, Leaf, Loader2 } from "lucide-react";
import { useWallet, useTrip } from "@/lib/store";

export const Route = createFileRoute("/food")({
  component: FoodPage,
});

type Item = { id: string; name: string; desc: string; price: number; veg: boolean; eta: string; img: string };

function FoodPage() {
  const { trip } = useTrip();
  const [stations, setStations] = useState<string[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [station, setStation] = useState("");
  const { balance, setBalance } = useWallet();

  useEffect(() => {
    setLoading(true);
    const source = trip?.from ?? "Chennai";
    const dest = trip?.to ?? "Bangalore";
    const apiBase = import.meta.env.VITE_API_URL ?? "/api";

    fetch(`${apiBase}/food/options?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(dest)}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch food options");
        return r.json();
      })
      .then((data) => {
        const loadedStations = data.stations || [];
        setStations(loadedStations);
        setItems(data.items || []);
        if (loadedStations.length > 0) {
          setStation(loadedStations[0]);
        }
      })
      .catch((err) => {
        console.error(err);
        // Minimal fallback on error
        setStations(["Katpadi (38 min)", "Jolarpettai (1h 12m)", "Bengaluru Cantt (4h 50m)"]);
        setItems([
          { id: "1", name: "South Indian Combo", desc: "Idli, vada, sambar, chutney", price: 180, veg: true, eta: "Katpadi", img: "🥘" },
          { id: "2", name: "Veg Biryani Meal", desc: "Hyderabadi style with raita", price: 240, veg: true, eta: "Jolarpettai", img: "🍛" },
          { id: "3", name: "Chicken Thali", desc: "Roti, curry, rice, dessert", price: 320, veg: false, eta: "Jolarpettai", img: "🍗" }
        ]);
        setStation("Katpadi (38 min)");
      })
      .finally(() => setLoading(false));
  }, [trip?.from, trip?.to]);

  const total = Object.entries(cart).reduce((s, [id, q]) => s + (items.find((i) => i.id === id)?.price ?? 0) * q, 0);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  const update = (id: string, d: number) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }));

  const checkout = () => {
    if (total === 0 || total > balance) return;
    setBalance(balance - total);
    setCart({});
    alert(`Order placed! Delivery at ${station.split(" (")[0]}.`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4 min-h-[400px]">
        <Loader2 className="size-10 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground">Loading onboard food options from the database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-2xl bg-primary/10 grid place-items-center text-primary">
            <Train className="size-6" />
          </div>
          <div className="flex-1">
            <div className="font-semibold">Onboard Food Delivery</div>
            <div className="text-xs text-muted-foreground">
              {trip ? `Available stations for your journey: ${trip.from} → ${trip.to}` : "Delivered to your seat at the next stations"}
            </div>
          </div>
        </div>
        
        {stations.length > 0 && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
            {stations.map((s) => (
              <button
                key={s}
                onClick={() => setStation(s)}
                className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition text-left sm:text-center ${
                  station === s ? "border-primary bg-primary/10 text-foreground" : "border-border bg-background text-muted-foreground hover:border-primary/50"
                }`}
              >
                <Clock className="size-3 inline mr-1" />
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => {
          const q = cart[item.id] ?? 0;
          return (
            <div key={item.id} className="rounded-2xl border border-border bg-card p-4 shadow-card flex gap-4">
              <div className="size-20 rounded-xl bg-secondary grid place-items-center text-4xl">{item.img}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className={`size-3.5 rounded border-2 ${item.veg ? "border-success" : "border-destructive"} grid place-items-center`}>
                    <div className={`size-1.5 rounded-full ${item.veg ? "bg-success" : "bg-destructive"}`} />
                  </div>
                  <div className="font-semibold truncate">{item.name}</div>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{item.desc}</div>
                <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                  <Leaf className="size-3" /> Delivered at {item.eta}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="font-bold tabular-nums">₹{item.price}</div>
                  {q === 0 ? (
                    <button onClick={() => update(item.id, 1)} className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 bg-secondary rounded-lg">
                      <button onClick={() => update(item.id, -1)} className="size-7 grid place-items-center"><Minus className="size-3" /></button>
                      <span className="text-sm font-bold tabular-nums w-4 text-center">{q}</span>
                      <button onClick={() => update(item.id, 1)} className="size-7 grid place-items-center"><Plus className="size-3" /></button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 0 && (
        <div className="sticky bottom-24 z-30">
          <button
            onClick={checkout}
            className="w-full rounded-2xl gradient-primary text-primary-foreground p-4 shadow-glow flex items-center justify-between font-semibold"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="size-5" />
              {count} item{count > 1 ? "s" : ""} · {station.split(" (")[0]}
            </span>
            <span>Pay ₹{total} →</span>
          </button>
        </div>
      )}
    </div>
  );
}
