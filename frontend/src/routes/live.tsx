import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Navigation, Clock, Shield, Mic, MapPin, UtensilsCrossed, X, ChevronRight, Car, Train, AlertTriangle, Moon } from "lucide-react";
import { MapView, CITY_COORDINATES } from "@/components/MapView";
import { SOSButton } from "@/components/SOSButton";
import { VoiceOrb } from "@/components/VoiceOrb";
import { speak, useSpeechRecognition } from "@/lib/voice";
import { useTrip, useWallet } from "@/lib/store";

export const Route = createFileRoute("/live")({
  component: LivePage,
});

// Fallback coordinates
const DEFAULT_FROM: [number, number] = [13.0827, 80.2707];
const DEFAULT_TO: [number, number] = [12.9716, 77.5946];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

type FoodItem = { id: string; name: string; price: number; veg: boolean; keywords: string[] };
const FOOD_MENU: FoodItem[] = [
  { id: "1", name: "South Indian Combo", price: 180, veg: true, keywords: ["combo", "south", "idli", "vada"] },
  { id: "2", name: "Veg Biryani Meal", price: 240, veg: true, keywords: ["biryani", "veg biryani", "rice"] },
  { id: "3", name: "Chicken Thali", price: 320, veg: false, keywords: ["chicken", "thali", "non veg", "nonveg"] },
  { id: "4", name: "Masala Dosa", price: 150, veg: true, keywords: ["dosa", "masala dosa"] },
  { id: "5", name: "Filter Coffee", price: 60, veg: true, keywords: ["coffee", "filter coffee"] },
  { id: "6", name: "Paneer Tikka Wrap", price: 200, veg: true, keywords: ["wrap", "paneer", "tikka"] },
];

type FoodStage = "idle" | "ask_diet" | "ask_item" | "ask_confirm" | "done";

function LivePage() {
  const { trip } = useTrip();
  const { balance, setBalance } = useWallet();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0.35);
  const { listening, transcript, start, stop } = useSpeechRecognition();

  // Night-safety auto-SOS escalation
  const [nightSafety, setNightSafety] = useState(false);
  const [riskAlert, setRiskAlert] = useState<{ reason: string; countdown: number } | null>(null);
  const riskRef = useRef<{ reason: string; countdown: number } | null>(null);
  riskRef.current = riskAlert;
  const escalatedRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sj_prefs");
      if (raw) setNightSafety(!!JSON.parse(raw).nightSafety);
    } catch {}
  }, []);

  useEffect(() => {
    if (!nightSafety || escalatedRef.current) return;
    const t = setTimeout(() => {
      escalatedRef.current = true;
      setRiskAlert({ reason: "Unusual route deviation detected near a low-safety zone", countdown: 10 });
      speak("Risk detected on your route. Auto S O S in 10 seconds. Say cancel to abort.");
    }, 18000);
    return () => clearTimeout(t);
  }, [nightSafety]);

  useEffect(() => {
    if (!riskAlert) return;
    if (riskAlert.countdown <= 0) {
      speak("Auto S O S triggered. Alerting your emergency contacts and the nearest authority.");
      setRiskAlert(null);
      return;
    }
    const id = setTimeout(() => setRiskAlert((r) => (r ? { ...r, countdown: r.countdown - 1 } : r)), 1000);
    return () => clearTimeout(id);
  }, [riskAlert]);

  const cancelRisk = () => {
    setRiskAlert(null);
    speak("Auto S O S cancelled.");
  };

  // Voice food flow
  const [foodStage, setFoodStage] = useState<FoodStage>("idle");
  const [foodDiet, setFoodDiet] = useState<"veg" | "nonveg" | null>(null);
  const [foodPick, setFoodPick] = useState<FoodItem | null>(null);
  const [foodLog, setFoodLog] = useState<{ role: "ai" | "user"; text: string }[]>([]);
  const lastFinalRef = useRef("");
  const stageRef = useRef<FoodStage>("idle");
  stageRef.current = foodStage;
  const dietRef = useRef<"veg" | "nonveg" | null>(null);
  dietRef.current = foodDiet;
  const pickRef = useRef<FoodItem | null>(null);
  pickRef.current = foodPick;

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => Math.min(1, p + 0.005)), 1500);
    return () => clearInterval(id);
  }, []);

  const isTrain = trip?.mode === "Train";

  function pushFood(role: "ai" | "user", text: string) {
    setFoodLog((l) => [...l, { role, text }]);
  }

  function startFoodFlow() {
    if (!isTrain) {
      speak("Voice food ordering is available only during train journeys.");
      return;
    }
    setFoodStage("ask_diet");
    setFoodDiet(null);
    setFoodPick(null);
    setFoodLog([{ role: "ai", text: "Sure! Would you like Veg or Non-veg?" }]);
    speak("Sure! Would you like veg or non-veg?");
  }

  function cancelFood() {
    setFoodStage("idle");
    setFoodDiet(null);
    setFoodPick(null);
    setFoodLog([]);
  }

  function handleFoodVoice(raw: string) {
    const t = raw.toLowerCase().trim();
    if (!t) return;
    pushFood("user", raw);

    if (t.includes("cancel") || t.includes("stop ordering") || t.includes("never mind")) {
      pushFood("ai", "Cancelled the order.");
      speak("Cancelled the order.");
      cancelFood();
      return;
    }

    const stage = stageRef.current;

    if (stage === "ask_diet") {
      if (t.includes("non") || t.includes("chicken") || t.includes("mutton")) {
        setFoodDiet("nonveg");
        const items = FOOD_MENU.filter((f) => !f.veg);
        const list = items.map((i) => `${i.name} for ₹${i.price}`).join(", ");
        const msg = `Here are non-veg options: ${list}. Which one would you like?`;
        pushFood("ai", msg);
        speak(msg);
        setFoodStage("ask_item");
      } else if (t.includes("veg") || t.includes("yes")) {
        setFoodDiet("veg");
        const items = FOOD_MENU.filter((f) => f.veg);
        const list = items.map((i) => i.name).join(", ");
        const msg = `Great. Veg options are: ${list}. Which one would you like?`;
        pushFood("ai", msg);
        speak(msg);
        setFoodStage("ask_item");
      } else {
        const msg = "Please say veg or non-veg.";
        pushFood("ai", msg);
        speak(msg);
      }
      return;
    }

    if (stage === "ask_item") {
      const pool = FOOD_MENU.filter((f) => (dietRef.current === "nonveg" ? !f.veg : f.veg));
      const match = pool.find((it) => it.keywords.some((k) => t.includes(k)) || t.includes(it.name.toLowerCase()));
      if (match) {
        setFoodPick(match);
        const msg = `${match.name} costs ₹${match.price}. Delivered at the next station Katpadi. Shall I confirm the order?`;
        pushFood("ai", msg);
        speak(msg);
        setFoodStage("ask_confirm");
      } else {
        const msg = "Sorry, I didn't catch that. Please say the dish name.";
        pushFood("ai", msg);
        speak(msg);
      }
      return;
    }

    if (stage === "ask_confirm") {
      const item = pickRef.current;
      if (!item) return;
      if (t.includes("yes") || t.includes("confirm") || t.includes("order it") || t.includes("book")) {
        if (balance < item.price) {
          const msg = `Insufficient wallet balance. You have ₹${balance}.`;
          pushFood("ai", msg);
          speak(msg);
          cancelFood();
          return;
        }
        setBalance(balance - item.price);
        const msg = `Order confirmed! ${item.name} for ₹${item.price}. It will be delivered to your seat at Katpadi.`;
        pushFood("ai", msg);
        speak(msg);
        setFoodStage("done");
      } else if (t.includes("no") || t.includes("change")) {
        const msg = "Okay, which dish would you like instead?";
        pushFood("ai", msg);
        speak(msg);
        setFoodStage("ask_item");
        setFoodPick(null);
      } else {
        const msg = "Please say yes to confirm or no to change.";
        pushFood("ai", msg);
        speak(msg);
      }
    }
  }

  useEffect(() => {
    if (!listening && transcript && transcript !== lastFinalRef.current) {
      lastFinalRef.current = transcript;
      const t = transcript.toLowerCase();

      // Active food flow takes priority
      if (stageRef.current !== "idle" && stageRef.current !== "done") {
        handleFoodVoice(transcript);
        return;
      }

      // Risk alert cancellation
      if (riskRef.current && (t.includes("cancel") || t.includes("i'm safe") || t.includes("im safe") || t.includes("abort"))) {
        cancelRisk();
        return;
      }

      if (t.includes("sos") || t.includes("help") || t.includes("emergency")) {
        speak("Triggering S O S. Alerting your emergency contacts now.");
      } else if (t.includes("food") || t.includes("hungry") || t.includes("order")) {
        if (isTrain) {
          startFoodFlow();
        } else {
          speak("Voice food ordering is available only during train journeys.");
        }
      } else if (t.includes("eta") || t.includes("how long") || t.includes("when")) {
        speak(`You are ${Math.round(progress * 100)} percent through your journey. Approximately ${Math.round((1 - progress) * 330)} minutes to arrival.`);
      } else if (t.length > 2) {
        speak(`You said: ${transcript}`);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening, transcript]);

  const resolveCityCoords = (city: string | undefined, defaultVal: [number, number]): [number, number] => {
    if (!city) return defaultVal;
    const key = city.trim().toLowerCase();
    return CITY_COORDINATES[key] || defaultVal;
  };

  const fromCoords = resolveCityCoords(trip?.from, DEFAULT_FROM);
  const toCoords = resolveCityCoords(trip?.to, DEFAULT_TO);

  const current: [number, number] = [
    lerp(fromCoords[0], toCoords[0], progress),
    lerp(fromCoords[1], toCoords[1], progress),
  ];

  if (!trip) {
    return (
      <div className="rounded-3xl border border-border p-10 text-center">
        <h2 className="text-xl font-semibold">No active journey</h2>
        <p className="text-sm text-muted-foreground mt-2">Book a trip to enable live tracking.</p>
        <Link to="/" className="mt-4 inline-flex px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm">
          Plan a trip
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {riskAlert && (
        <div className="rounded-2xl border-2 border-destructive bg-destructive/10 p-4 shadow-card flex items-start gap-3 animate-pulse-ring">
          <div className="size-10 rounded-full bg-destructive text-destructive-foreground grid place-items-center shrink-0">
            <AlertTriangle className="size-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-widest text-destructive font-semibold flex items-center gap-1">
              <Moon className="size-3" /> Night-safety risk detected
            </div>
            <div className="font-semibold mt-0.5 text-sm">{riskAlert.reason}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Auto SOS to your contacts in <span className="font-bold text-destructive tabular-nums">{riskAlert.countdown}s</span>. Say "cancel" or "I'm safe" to abort.
            </div>
          </div>
          <button onClick={cancelRisk} className="px-3 py-2 rounded-lg bg-background border border-border text-xs font-medium hover:bg-secondary shrink-0">
            I'm safe
          </button>
        </div>
      )}

      <div className="rounded-3xl overflow-hidden border border-border shadow-card relative">
        <MapView from={trip.from} to={trip.to} current={current} fromLabel={trip.from} toLabel={trip.to} mode={trip.mode} className="w-full h-[360px]" />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <div className="px-3 py-1.5 rounded-full bg-background/90 backdrop-blur text-xs font-medium shadow-card flex items-center gap-2">
            <span className="size-2 rounded-full bg-success animate-pulse" /> LIVE
          </div>
          <div className="px-3 py-1.5 rounded-full bg-background/90 backdrop-blur text-xs font-medium shadow-card">
            {trip.pnr}
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest">In transit</div>
            <div className="text-xl font-bold mt-1">{trip.from} → {trip.to}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold tabular-nums">{Math.round((1 - progress) * 330)}<span className="text-sm text-muted-foreground">m</span></div>
            <div className="text-xs text-muted-foreground">to arrival</div>
          </div>
        </div>
        <div className="relative h-2 rounded-full bg-secondary overflow-hidden">
          <div className="absolute inset-y-0 left-0 gradient-primary rounded-full transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="size-3" /> {trip.from}</span>
          <span>{Math.round(progress * 100)}% complete</span>
          <span className="flex items-center gap-1">{trip.to} <MapPin className="size-3" /></span>
        </div>
        <button
          onClick={() => navigate({ to: "/itinerary" })}
          className="mt-4 w-full flex items-center justify-between px-4 py-3 rounded-xl bg-secondary hover:bg-secondary/70 text-sm font-medium transition"
        >
          <span>View full trip details</span>
          <ChevronRight className="size-4" />
        </button>
      </section>

      {(() => {
        const len = trip.itinerary.length;
        const idx = Math.min(len - 1, Math.max(0, Math.floor(progress * len)));
        const current = trip.itinerary[idx];
        const next = trip.itinerary[idx + 1];
        const minsToNext = Math.max(5, Math.round((1 / len) * (1 - progress) * 330));
        const isCab = /cab|ola|uber|pickup/i.test(current.title + " " + current.detail);
        const Icon = isCab ? Car : trip.mode === "Train" ? Train : Navigation;
        return (
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-3xl border border-primary/40 bg-card p-5 shadow-card">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-primary font-semibold">
                <span className="size-2 rounded-full bg-primary animate-pulse" /> Now
              </div>
              <div className="mt-3 flex items-start gap-3">
                <div className="size-11 rounded-2xl bg-primary/15 text-primary grid place-items-center shrink-0">
                  <Icon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">{current.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{current.detail}</div>
                  {isCab && (
                    <div className="mt-2 text-xs text-foreground">
                      Pickup at <span className="font-medium">{trip.from} Residence Gate</span> · Driver Suresh · ⭐ 4.8
                    </div>
                  )}
                  <div className="mt-2 text-xs text-primary font-medium">Started at {current.time}</div>
                </div>
              </div>
            </section>

            {next ? (
              <section className="rounded-3xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                  Next up
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <div className="size-11 rounded-2xl bg-secondary text-foreground grid place-items-center shrink-0">
                    <Clock className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{next.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{next.detail}</div>
                    <div className="mt-2 text-xs">
                      Reaches by <span className="font-medium">{next.time}</span> · in ~{minsToNext} min
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              <section className="rounded-3xl border border-success/30 bg-success/5 p-5 shadow-card">
                <div className="text-xs uppercase tracking-widest text-success font-semibold">Final leg</div>
                <div className="mt-2 font-semibold">You're almost at {trip.to}</div>
              </section>
            )}
          </div>
        );
      })()}

      <div className="grid gap-4 sm:grid-cols-3">
        <InfoTile icon={<Navigation className="size-5" />} label="Speed" value="92 km/h" />
        <InfoTile icon={<Clock className="size-5" />} label="Next stop" value="Katpadi · 38m" />
        <InfoTile icon={<Shield className="size-5" />} label="Safety score" value={nightSafety ? "9.2 / 10 · Night-guard" : "9.2 / 10"} accent="success" />
      </div>

      {/* Voice-driven food ordering — only for trains */}
      {isTrain && (
        <section className="rounded-3xl border border-primary/30 bg-card p-6 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className="size-12 rounded-2xl bg-primary/10 text-primary grid place-items-center shrink-0">
                <UtensilsCrossed className="size-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">Order food by voice</div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Say <span className="text-foreground font-medium">"order food"</span> or <span className="text-foreground font-medium">"I'm hungry"</span>. I'll ask veg/non-veg, the dish, and confirm before booking.
                </p>
              </div>
            </div>
            {foodStage !== "idle" && (
              <button onClick={cancelFood} className="size-8 grid place-items-center rounded-lg hover:bg-destructive/10 text-destructive" aria-label="Cancel order">
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <VoiceOrb listening={listening} onClick={() => (listening ? stop() : start())} size="sm" />
            <div className="text-xs text-muted-foreground flex-1">
              {listening
                ? <span className="text-primary font-medium">Listening…</span>
                : foodStage === "ask_diet" ? "Reply: Veg or Non-veg"
                : foodStage === "ask_item" ? "Reply with the dish name"
                : foodStage === "ask_confirm" ? "Reply: Yes to confirm, No to change"
                : foodStage === "done" ? "Order placed ✓"
                : "Tap to talk"}
            </div>
            {foodStage === "idle" && (
              <button onClick={startFoodFlow} className="text-xs px-3 py-1.5 rounded-full bg-primary text-primary-foreground font-medium">
                Start order
              </button>
            )}
          </div>

          {foodLog.length > 0 && (
            <div className="mt-4 space-y-2 max-h-56 overflow-y-auto pr-1">
              {foodLog.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                    m.role === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "bg-secondary rounded-bl-md"
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6 shadow-card">
        <div className="flex items-start gap-5">
          <SOSButton />
          <div className="flex-1">
            <div className="font-semibold text-destructive">Emergency SOS</div>
            <p className="text-sm text-muted-foreground mt-1">
              Tap the button or say <span className="font-medium text-foreground">"Hey Journey, SOS"</span> to instantly alert your emergency contacts and the nearest authority.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <VoiceOrb listening={listening} onClick={() => (listening ? stop() : start())} size="sm" />
              <div className="text-xs text-muted-foreground">
                {listening ? <span className="text-primary font-medium">Listening — say "SOS", "ETA"{isTrain ? ", or 'Order food'" : ""}…</span> : "Voice commands ready"}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Upcoming on your route</h2>
          <Mic className="size-4 text-muted-foreground" />
        </div>
        <div className="space-y-3">
          {trip.itinerary.slice(1, 4).map((s, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
              <div className="text-xs font-bold text-primary tabular-nums w-12">{s.time}</div>
              <div className="flex-1">
                <div className="font-medium text-sm">{s.title}</div>
                <div className="text-xs text-muted-foreground">{s.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function InfoTile({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: "success" }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className={`flex items-center gap-2 text-xs uppercase tracking-wider ${accent === "success" ? "text-success" : "text-muted-foreground"}`}>
        <span className={accent === "success" ? "text-success" : "text-primary"}>{icon}</span>
        {label}
      </div>
      <div className="mt-1.5 font-semibold">{value}</div>
    </div>
  );
}
