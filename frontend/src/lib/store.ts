// Simple in-memory store (mock). Persists in localStorage where useful.
import { useEffect, useState } from "react";

export type TripPlan = {
  id: string;
  from: string;
  to: string;
  date: string;
  mode: "Train" | "Flight" | "Bus" | "Cab";
  cost: number;
  duration: string;
  pnr: string;
  seat: string;
  departure: string;
  arrival: string;
  hotel?: string;
  itinerary: { time: string; title: string; detail: string }[];
};

const KEY_TRIP = "sj_trip";
const KEY_WALLET = "sj_wallet";
const KEY_HISTORY = "sj_history";

export function useTrip() {
  const [trip, setTrip] = useState<TripPlan | null>(null);
  useEffect(() => {
    const raw = localStorage.getItem(KEY_TRIP);
    if (raw) setTrip(JSON.parse(raw));
  }, []);
  const save = (t: TripPlan | null) => {
    if (t) localStorage.setItem(KEY_TRIP, JSON.stringify(t));
    else localStorage.removeItem(KEY_TRIP);
    setTrip(t);
  };
  return { trip, setTrip: save };
}

export type TripHistoryItem = { id: string; from: string; to: string; date: string; mode: TripPlan["mode"]; cost: number; status: "Completed" | "Cancelled" };

const DEFAULT_HISTORY: TripHistoryItem[] = [
  { id: "TRP-2026-0531", from: "Chennai", to: "Hyderabad", date: "2026-05-31", mode: "Flight", cost: 4200, status: "Completed" },
  { id: "TRP-2026-0512", from: "Bengaluru", to: "Mysore", date: "2026-05-12", mode: "Train", cost: 320, status: "Completed" },
  { id: "TRP-2026-0428", from: "Chennai", to: "Pondicherry", date: "2026-04-28", mode: "Bus", cost: 480, status: "Completed" },
  { id: "TRP-2026-0405", from: "Mumbai", to: "Pune", date: "2026-04-05", mode: "Cab", cost: 2100, status: "Cancelled" },
];

export function useHistory() {
  const [history, setHistory] = useState<TripHistoryItem[]>(DEFAULT_HISTORY);
  useEffect(() => {
    const raw = localStorage.getItem(KEY_HISTORY);
    if (raw) {
      try { setHistory(JSON.parse(raw)); } catch {}
    }
  }, []);
  return { history, setHistory };
}

export function useWallet() {
  const [balance, setBalance] = useState(8500);
  useEffect(() => {
    const raw = localStorage.getItem(KEY_WALLET);
    if (raw) setBalance(Number(raw));
  }, []);
  const update = (v: number) => {
    localStorage.setItem(KEY_WALLET, String(v));
    setBalance(v);
  };
  return { balance, setBalance: update };
}

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
};

const KEY_USER = "sj_user";
const DEFAULT_USER: UserProfile = {
  name: "Rahul Kumar",
  email: "rahul@example.com",
  phone: "+91 98000 12345",
};

export function useUser() {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  useEffect(() => {
    const raw = localStorage.getItem(KEY_USER);
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {}
    }
  }, []);
  const update = (next: UserProfile) => {
    localStorage.setItem(KEY_USER, JSON.stringify(next));
    setUser(next);
  };
  return { user, setUser: update };
}


export const SAMPLE_PLAN: TripPlan = {
  id: "TRP-2026-0615",
  from: "Chennai",
  to: "Bengaluru",
  date: "2026-06-16",
  mode: "Train",
  cost: 1250,
  duration: "5h 30m",
  pnr: "PNR 8472 1093",
  seat: "S5 · 42 (Lower)",
  departure: "06:00 · MAS",
  arrival: "11:30 · SBC",
  hotel: "Treebo Trend Indiranagar",
  itinerary: [
    { time: "05:30", title: "Cab pickup", detail: "Ola Mini · OLA-4421 · ₹240" },
    { time: "06:00", title: "Train Departure", detail: "Shatabdi Express · MAS → SBC" },
    { time: "08:30", title: "Onboard Breakfast", detail: "South Indian combo · ₹180" },
    { time: "11:30", title: "Arrival SBC", detail: "Cab to hotel · ₹320" },
    { time: "12:30", title: "Hotel Check-in", detail: "Treebo Trend Indiranagar" },
    { time: "19:00", title: "Dinner Reservation", detail: "Truffles · ₹650" },
  ],
};
