import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, Bus, Car, Plane, Sparkles, Train, Volume2 } from "lucide-react";
import { VoiceOrb } from "@/components/VoiceOrb";
import { speak, useSpeechRecognition } from "@/lib/voice";
import { SAMPLE_PLAN, useTrip, useWallet } from "@/lib/store";
import { getAiStatus, sendChat, type ChatHistoryItem, type PlanTripResult } from "@/lib/api";

export const Route = createFileRoute("/")({ component: PlannerPage });

type TripOption = {
  mode: "Train" | "Flight" | "Bus" | "Cab";
  name: string;
  duration: string;
  cost: number;
  depart: string;
  arrive: string;
};

type Msg = { role: "user" | "ai"; text: string; options?: TripOption[] };
const modeIcon = { Train, Flight: Plane, Bus, Cab: Car } as const;

function optionsFromPlan(result: PlanTripResult): TripOption[] {
  const recommended = result.travel_plan.recommended_plan.transport;
  const all = [
    { transport: recommended.mode, cost: recommended.cost, duration: recommended.duration, ...recommended },
    ...result.travel_plan.alternative_plans,
  ];
  return all.slice(0, 3).map((raw, index) => {
    const item = raw as Record<string, unknown>;
    const mode = String(item.transport ?? item.mode) as TripOption["mode"];
    return {
      mode,
      name: String(item.train_name ?? item.operator ?? item.bus_type ?? `${mode} option ${index + 1}`),
      duration: String(item.duration ?? "--"),
      cost: Number(item.cost ?? 0),
      depart: String(item.departure_time ?? "--"),
      arrive: String(item.arrival_time ?? "--"),
    };
  });
}

function PlannerPage() {
  const navigate = useNavigate();
  const { setTrip } = useTrip();
  const { balance, setBalance } = useWallet();
  const { listening, transcript, start, stop, supported } = useSpeechRecognition();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "ai", text: "Hi! I’m connected to your local Qwen 2.5 model. You can say “book a train to Salem”, “I’m travelling from Coimbatore”, or provide the trip naturally in multiple messages." },
  ]);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [tripContext, setTripContext] = useState<Record<string, unknown>>({});
  const [latestPlan, setLatestPlan] = useState<PlanTripResult | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ available: boolean; model: string; reason?: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastTranscript = useRef("");

  useEffect(() => {
    getAiStatus().then(setAiStatus).catch(() => setAiStatus({ available: false, model: "qwen2.5:1.5b", reason: "Backend offline" }));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!listening && transcript && transcript !== lastTranscript.current) {
      lastTranscript.current = transcript;
      void handleMessage(transcript);
    }
  }, [listening, transcript]);

  async function handleMessage(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;
    const nextHistory: ChatHistoryItem[] = [...history, { role: "user", content: text }];
    setMessages((old) => [...old, { role: "user", text }]);
    setHistory(nextHistory);
    setLoading(true);

    try {
      const response = await sendChat({ message: text, history, trip_context: tripContext });
      const options = response.plan ? optionsFromPlan(response.plan) : undefined;
      setMessages((old) => [...old, { role: "ai", text: response.reply, options }]);
      setHistory([...nextHistory, { role: "assistant", content: response.reply }]);
      setTripContext(response.trip_context ?? {});
      if (response.plan) setLatestPlan(response.plan);
      speak(response.reply);
    } catch (error) {
      const reply = error instanceof Error ? error.message : "Unable to reach the local AI backend.";
      setMessages((old) => [...old, { role: "ai", text: reply }]);
      setHistory([...nextHistory, { role: "assistant", content: reply }]);
    } finally {
      setLoading(false);
    }
  }

  function confirmBooking(option: TripOption) {
    if (!latestPlan) return;
    if (balance < option.cost) {
      const reply = `Your wallet balance is ₹${balance}, so this ₹${option.cost} option cannot be confirmed.`;
      setMessages((old) => [...old, { role: "ai", text: reply }]);
      speak(reply);
      return;
    }
    setBalance(balance - option.cost);
    const request = latestPlan.user_request;
    setTrip({
      ...SAMPLE_PLAN,
      id: latestPlan.travel_plan.trip_id,
      from: request.source,
      to: request.destination,
      mode: option.mode,
      cost: option.cost,
      duration: option.duration,
      departure: option.depart,
      arrival: option.arrive,
      hotel: latestPlan.travel_plan.recommended_plan.stay?.name ?? SAMPLE_PLAN.hotel,
      itinerary: latestPlan.travel_plan.itinerary.map((item) => ({
        time: item.time,
        title: item.activity,
        detail: `${request.source} → ${request.destination}`,
      })),
    });
    const reply = `${option.name} has been selected for demo confirmation. Opening your itinerary.`;
    setMessages((old) => [...old, { role: "ai", text: reply }]);
    speak(reply);
    setTimeout(() => navigate({ to: "/itinerary" }), 900);
  }

  function send() {
    const value = input;
    setInput("");
    void handleMessage(value);
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl gradient-hero p-6 sm:p-8 text-primary-foreground shadow-glow">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <Sparkles className="size-3.5" /> Local AI journey assistant
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Talk naturally.<br />Qwen handles the journey.</h1>
          <p className="mt-2 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
            Your messages go to locally running Qwen 2.5, which works with the travel, safety, food, wallet and booking modules.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="font-semibold">Journey Assistant</div>
            <div className="text-xs text-muted-foreground">
              {loading ? "Qwen is thinking…" : listening ? "Listening…" : supported ? "Speak or type naturally" : "Type your message"}
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs">
            <Bot className="size-4" />
            <span>{aiStatus?.model ?? "qwen2.5:1.5b"}</span>
            <span className={`size-2 rounded-full ${aiStatus?.available ? "bg-green-500" : "bg-amber-500"}`} />
          </div>
        </div>

        <div ref={scrollRef} className="h-[470px] space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={message.role === "user" ? "max-w-[82%]" : "w-full max-w-[92%]"}>
                <div className={message.role === "user"
                  ? "rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                  : "rounded-2xl rounded-bl-md bg-secondary px-4 py-3 text-sm leading-relaxed"}>
                  {message.text}
                </div>
                {message.options && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {message.options.map((option, optionIndex) => {
                      const Icon = modeIcon[option.mode] ?? Car;
                      return (
                        <button key={optionIndex} onClick={() => confirmBooking(option)} className="group rounded-2xl border border-border bg-background p-4 text-left transition hover:border-primary hover:shadow-glow">
                          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                            <Icon className="size-4 text-primary" /> {option.mode}
                          </div>
                          <div className="mt-2 font-semibold">{option.name}</div>
                          <div className="mt-1 text-xs text-muted-foreground">{option.depart} → {option.arrive} · {option.duration}</div>
                          <div className="mt-3 flex items-center justify-between">
                            <strong>₹{option.cost}</strong><ArrowRight className="size-4 text-primary transition group-hover:translate-x-1" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && <div className="text-sm text-muted-foreground">Qwen is interpreting your request and calling the journey modules…</div>}
        </div>

        <div className="border-t border-border bg-background/50 px-5 py-4">
          <div className="flex items-center gap-3">
            <VoiceOrb listening={listening} onClick={() => (listening ? stop() : start())} size="sm" />
            <input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && send()} placeholder="Example: I’m in Chennai and need to reach Bengaluru cheaply" className="flex-1 rounded-xl bg-secondary px-4 py-3 text-sm outline-none ring-primary focus:ring-2" />
            <button disabled={loading || !input.trim()} onClick={send} className="rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50">Send</button>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Volume2 className="size-3.5" /> Replies are spoken when browser voice output is available.</div>
        </div>
      </section>
    </div>
  );
}
