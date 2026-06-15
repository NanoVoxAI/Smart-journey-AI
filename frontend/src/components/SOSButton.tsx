import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { speak } from "@/lib/voice";

export function SOSButton() {
  const [active, setActive] = useState(false);
  const trigger = () => {
    setActive(true);
    speak("S O S triggered. Alerting your emergency contacts and nearest authority.");
    setTimeout(() => setActive(false), 4000);
  };
  return (
    <div className="relative">
      {active && <div className="absolute inset-0 rounded-full bg-destructive/40 animate-pulse-ring" />}
      <button
        onClick={trigger}
        className="relative size-20 rounded-full grid place-items-center bg-destructive text-destructive-foreground shadow-glow hover:scale-105 active:scale-95 transition font-bold tracking-widest"
      >
        <div className="flex flex-col items-center">
          <AlertTriangle className="size-6 mb-0.5" />
          <span className="text-xs">SOS</span>
        </div>
      </button>
    </div>
  );
}
