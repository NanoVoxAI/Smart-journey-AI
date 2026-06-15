import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, MapPin, Clock, Ticket, Hotel, ArrowRight } from "lucide-react";
import { useTrip } from "@/lib/store";
import { MapView } from "@/components/MapView";

export const Route = createFileRoute("/itinerary")({
  component: ItineraryPage,
});

function ItineraryPage() {
  const { trip } = useTrip();
  const navigate = useNavigate();

  if (!trip) {
    return (
      <div className="rounded-3xl border border-border p-10 text-center">
        <h2 className="text-xl font-semibold">No active booking</h2>
        <p className="text-sm text-muted-foreground mt-2">Plan a trip first.</p>
        <Link to="/" className="mt-4 inline-flex px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm">
          Plan a trip
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl gradient-primary p-6 text-primary-foreground shadow-glow">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest opacity-90">
          <CheckCircle2 className="size-4" /> Booking Confirmed
        </div>
        <div className="mt-3 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="text-3xl font-bold tracking-tight">
              {trip.from} → {trip.to}
            </div>
            <div className="opacity-90 text-sm mt-1">
              {trip.mode} · {trip.duration} · {trip.pnr}
            </div>
          </div>
          <button
            onClick={() => navigate({ to: "/live" })}
            className="px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur hover:bg-white/25 text-sm font-medium flex items-center gap-2"
          >
            Start Live Tracking <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      <MapView from={trip.from} to={trip.to} fromLabel={trip.from} toLabel={trip.to} mode={trip.mode} className="w-full h-64 rounded-3xl overflow-hidden shadow-card" />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={<Ticket className="size-5" />} label="Seat" value={trip.seat} />
        <Stat icon={<Clock className="size-5" />} label="Departure" value={trip.departure} />
        <Stat icon={<MapPin className="size-5" />} label="Arrival" value={trip.arrival} />
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">Your Itinerary</h2>
          <span className="text-xs text-muted-foreground">{trip.itinerary.length} stops</span>
        </div>
        <ol className="relative border-l-2 border-dashed border-border pl-6 space-y-5">
          {trip.itinerary.map((s, i) => (
            <li key={i} className="relative">
              <div className="absolute -left-[33px] top-1 size-5 rounded-full bg-primary ring-4 ring-background grid place-items-center">
                <div className="size-1.5 rounded-full bg-primary-foreground" />
              </div>
              <div className="text-xs font-medium text-primary tabular-nums">{s.time}</div>
              <div className="font-semibold mt-0.5">{s.title}</div>
              <div className="text-sm text-muted-foreground">{s.detail}</div>
            </li>
          ))}
        </ol>
      </section>

      {trip.hotel && (
        <section className="rounded-3xl border border-border bg-card p-6 shadow-card flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-primary/10 grid place-items-center text-primary">
            <Hotel className="size-6" />
          </div>
          <div className="flex-1">
            <div className="font-semibold">{trip.hotel}</div>
            <div className="text-xs text-muted-foreground">Check-in 12:30 · 2 nights · Confirmation HTL-9921</div>
          </div>
          <button className="px-3 py-2 rounded-lg bg-secondary text-sm">Details</button>
        </section>
      )}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider">
        <span className="text-primary">{icon}</span>
        {label}
      </div>
      <div className="mt-1.5 font-semibold">{value}</div>
    </div>
  );
}
