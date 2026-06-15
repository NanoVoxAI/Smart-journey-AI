import { Mic, MicOff } from "lucide-react";

interface Props {
  listening: boolean;
  onClick: () => void;
  size?: "sm" | "lg";
}

export function VoiceOrb({ listening, onClick, size = "lg" }: Props) {
  const dim = size === "lg" ? "size-20" : "size-12";
  return (
    <div className="relative inline-grid place-items-center">
      {listening && <div className={`absolute ${dim} rounded-full bg-primary/40 animate-pulse-ring`} />}
      {listening && <div className={`absolute ${dim} rounded-full bg-primary/20 animate-pulse-ring`} style={{ animationDelay: "0.4s" }} />}
      <button
        onClick={onClick}
        className={`relative ${dim} rounded-full grid place-items-center gradient-hero text-primary-foreground shadow-glow hover:scale-105 active:scale-95 transition`}
        aria-label={listening ? "Stop listening" : "Start listening"}
      >
        {listening ? <MicOff className={size === "lg" ? "size-7" : "size-5"} /> : <Mic className={size === "lg" ? "size-7" : "size-5"} />}
      </button>
    </div>
  );
}
