import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Phone, Plus, Trash2, Shield, Bell, Globe, Mic, User, History, Train, Plane, Bus, Car, CheckCircle2, XCircle } from "lucide-react";
import { useHistory, useUser } from "@/lib/store";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

type Contact = { id: string; name: string; phone: string; relation: string };

const PREF_KEY = "sj_prefs";
type Prefs = { voice: boolean; alerts: boolean; nightSafety: boolean; language: boolean };
const DEFAULT_PREFS: Prefs = { voice: true, alerts: true, nightSafety: false, language: false };

function loadPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function AccountPage() {
  const { history } = useHistory();
  const { user, setUser } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");

  const [contacts, setContacts] = useState<Contact[]>([
    { id: "1", name: "Aarav (Dad)", phone: "+91 98765 43210", relation: "Family" },
    { id: "2", name: "Priya", phone: "+91 91234 56780", relation: "Friend" },
  ]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  const updatePref = (k: keyof Prefs, v: boolean) => {
    setPrefs((p) => {
      const next = { ...p, [k]: v };
      try {
        localStorage.setItem(PREF_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const add = () => {
    if (!name || !phone) return;
    setContacts((c) => [...c, { id: Date.now().toString(), name, phone, relation: "Other" }]);
    setName(""); setPhone("");
  };
  const remove = (id: string) => setContacts((c) => c.filter((x) => x.id !== id));

  const startEdit = () => {
    setEditName(user.name);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setIsEditing(true);
  };

  const saveProfile = () => {
    if (!editName.trim()) return;
    setUser({ name: editName.trim(), email: editEmail.trim(), phone: editPhone.trim() });
    setIsEditing(false);
  };

  const getInitials = (n: string) => {
    return n.split(" ").filter(Boolean).map(x => x[0]).join("").toUpperCase().slice(0, 2) || "U";
  };

  return (
    <div className="space-y-6">
      {isEditing ? (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-card flex flex-col md:flex-row md:items-center gap-4">
          <div className="size-16 rounded-full gradient-hero grid place-items-center text-primary-foreground text-2xl font-bold self-center md:self-auto shrink-0">
            {getInitials(editName)}
          </div>
          <div className="flex-1 space-y-3 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Full Name"
                className="px-3 py-2 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 ring-primary w-full"
              />
              <input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="Email Address"
                className="px-3 py-2 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 ring-primary w-full"
              />
              <input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="Phone Number"
                className="px-3 py-2 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 ring-primary w-full"
              />
            </div>
          </div>
          <div className="flex gap-2 shrink-0 self-end md:self-auto w-full md:w-auto justify-end">
            <button onClick={saveProfile} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/95 transition">
              Save
            </button>
            <button onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-xl bg-secondary text-sm hover:bg-secondary/80 transition">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-card flex items-center gap-4 animate-fade-in">
          <div className="size-16 rounded-full gradient-hero grid place-items-center text-primary-foreground text-2xl font-bold">
            {getInitials(user.name)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-lg truncate">{user.name}</div>
            <div className="text-sm text-muted-foreground truncate">
              {user.email} · {user.phone}
            </div>
          </div>
          <button onClick={startEdit} className="px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 transition text-sm flex items-center gap-1 shrink-0">
            <User className="size-4" /> Edit
          </button>
        </div>
      )}

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 mb-1">
          <Shield className="size-5 text-destructive" />
          <h2 className="font-semibold">Emergency Contacts</h2>
        </div>
        <p className="text-xs text-muted-foreground mb-4">These contacts are auto-notified on SOS trigger.</p>

        <div className="space-y-2 mb-4">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
              <div className="size-10 rounded-full bg-primary/15 text-primary grid place-items-center">
                <Phone className="size-4" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.phone} · {c.relation}</div>
              </div>
              <button onClick={() => remove(c.id)} className="size-9 grid place-items-center rounded-lg hover:bg-destructive/10 text-destructive">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contact name"
            className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 ring-primary"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 …"
            className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 ring-primary"
          />
          <button onClick={add} className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1 justify-center">
            <Plus className="size-4" /> Add
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <h2 className="font-semibold mb-4">Preferences</h2>
        <div className="space-y-1">
          <Toggle icon={<Mic className="size-4" />} title="Voice activation" desc="Listen for 'Hey Journey' wake word" on={prefs.voice} onChange={(v) => updatePref("voice", v)} />
          <Toggle icon={<Bell className="size-4" />} title="Live trip alerts" desc="Notify on delays, station arrivals" on={prefs.alerts} onChange={(v) => updatePref("alerts", v)} />
          <Toggle
            icon={<Shield className="size-4" />}
            title="Night travel safety"
            desc={prefs.nightSafety ? "ON — Auto-sharing location after 10pm" : "Auto-share location after 10pm"}
            on={prefs.nightSafety}
            onChange={(v) => updatePref("nightSafety", v)}
          />
          <Toggle icon={<Globe className="size-4" />} title="Language" desc="English (India)" on={prefs.language} onChange={(v) => updatePref("language", v)} />
        </div>
        {prefs.nightSafety && (
          <div className="mt-4 p-3 rounded-xl bg-success/10 border border-success/30 text-xs text-foreground">
            <span className="font-semibold text-success">Active:</span> Your live location will be auto-shared with all emergency contacts between 10:00 PM and 6:00 AM.
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <History className="size-5 text-primary" />
            <h2 className="font-semibold">Trip History</h2>
          </div>
          <span className="text-xs text-muted-foreground">{history.length} trips</span>
        </div>
        <div className="space-y-2">
          {history.map((h) => {
            const ModeIcon = h.mode === "Train" ? Train : h.mode === "Flight" ? Plane : h.mode === "Bus" ? Bus : Car;
            const ok = h.status === "Completed";
            return (
              <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                <div className="size-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
                  <ModeIcon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{h.from} → {h.to}</div>
                  <div className="text-xs text-muted-foreground">{h.date} · {h.mode} · {h.id}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold tabular-nums">₹{h.cost.toLocaleString("en-IN")}</div>
                  <div className={`text-[11px] flex items-center gap-1 justify-end ${ok ? "text-success" : "text-destructive"}`}>
                    {ok ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
                    {h.status}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Toggle({
  icon, title, desc, on, onChange,
}: { icon: React.ReactNode; title: string; desc: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-border last:border-0">
      <div className="size-9 rounded-lg bg-secondary text-primary grid place-items-center">{icon}</div>
      <div className="flex-1">
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!on)}
        aria-pressed={on}
        className={`w-11 h-6 rounded-full transition relative ${on ? "bg-primary" : "bg-secondary border border-border"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}
