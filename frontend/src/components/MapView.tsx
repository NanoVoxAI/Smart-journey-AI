import { useEffect, useRef } from "react";

type LatLng = [number, number];

interface Props {
  from: LatLng | string;
  to: LatLng | string;
  current?: LatLng;
  fromLabel?: string;
  toLabel?: string;
  mode?: "Train" | "Flight" | "Bus" | "Cab" | "Car";
  className?: string;
}

export const CITY_COORDINATES: Record<string, [number, number]> = {
  "bangalore": [12.9716, 77.5946],
  "bengaluru": [12.9716, 77.5946],
  "chennai": [13.0827, 80.2707],
  "mumbai": [19.0760, 72.8777],
  "delhi": [28.6139, 77.2090],
  "hyderabad": [17.3850, 78.4867],
  "goa": [15.2993, 74.1240],
  "mysore": [12.2958, 76.6394],
  "madurai": [9.9252, 78.1198],
  "coimbatore": [11.0168, 76.9558],
  "kochi": [9.9312, 76.2673],
  "cochin": [9.9312, 76.2673],
  "kolkata": [22.5726, 88.3639],
  "pune": [18.5204, 73.8567],
  "ahmedabad": [23.0225, 72.5714],
  "jaipur": [26.9124, 75.7873],
  "lucknow": [26.8467, 80.9462],
  "patna": [25.5941, 85.1376],
  "bhubaneswar": [20.2961, 85.8245],
  "visakhapatnam": [17.6868, 83.2185],
  "chandigarh": [30.7333, 76.7794],
  "dehradun": [30.3165, 78.0322],
  "nagpur": [21.1458, 79.0882],
  "indore": [22.7196, 75.8577],
  "trichy": [10.7905, 78.7047],
  "varanasi": [25.3176, 82.9739],
  "surat": [21.1702, 72.8311],
  "salem": [11.6643, 78.1460]
};

export function MapView({ from, to, current, fromLabel = "Start", toLabel = "Destination", mode, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const liveMarkerRef = useRef<any>(null);
  const LRef = useRef<any>(null);

  const resolveCoords = (val: LatLng | string, defaultVal: LatLng): LatLng => {
    if (typeof val === "string") {
      const key = val.trim().toLowerCase();
      return CITY_COORDINATES[key] || defaultVal;
    }
    return val;
  };

  const fromCoords = resolveCoords(from, [13.0827, 80.2707]);
  const toCoords = resolveCoords(to, [12.9716, 77.5946]);

  // Init map once per from/to
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      LRef.current = L;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(ref.current, { zoomControl: false, attributionControl: false }).setView(fromCoords, 7);
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

      const startIcon = L.divIcon({
        className: "",
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:oklch(0.58 0.13 195);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.3)"></div>`,
      });
      const endIcon = L.divIcon({
        className: "",
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:oklch(0.72 0.17 45);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.3)"></div>`,
      });

      L.marker(fromCoords, { icon: startIcon }).addTo(map).bindTooltip(fromLabel);
      L.marker(toCoords, { icon: endIcon }).addTo(map).bindTooltip(toLabel);

      let polylineColor = "oklch(0.58 0.13 195)"; // Default cyan
      let polylineDash = "8 8";
      let polylineWeight = 4;

      const normMode = mode ? mode.trim().toLowerCase() : "";
      if (normMode === "flight" || normMode === "plane") {
        polylineColor = "oklch(0.61 0.18 220)"; // Sky blue
        polylineDash = "5 10";
      } else if (normMode === "train") {
        polylineColor = "oklch(0.45 0.05 240)"; // Steel gray
        polylineDash = "5 5";
      } else if (normMode === "bus") {
        polylineColor = "oklch(0.51 0.24 280)"; // Purple
        polylineDash = "10 5";
      } else if (normMode === "cab" || normMode === "car") {
        polylineColor = "oklch(0.70 0.19 70)"; // Amber/yellow
        polylineDash = "";
      }

      L.polyline([fromCoords, toCoords], {
        color: polylineColor,
        weight: polylineWeight,
        opacity: 0.8,
        dashArray: polylineDash,
      }).addTo(map);

      map.fitBounds([fromCoords, toCoords], { padding: [40, 40] });
    })();
    return () => {
      cancelled = true;
      liveMarkerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromCoords[0], fromCoords[1], toCoords[0], toCoords[1], fromLabel, toLabel, mode]);

  // Update / create live marker when `current` changes — does not recreate the map
  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!L || !map || !current) return;

    let iconHtml = `<div style="position:relative;width:22px;height:22px;">
      <div style="position:absolute;inset:0;border-radius:9999px;background:oklch(0.65 0.16 155);border:3px solid white;box-shadow:0 0 0 0 rgba(34,197,94,.7);animation:pulse-ring 1.6s infinite"></div>
    </div>`;

    const normMode = mode ? mode.trim().toLowerCase() : "";
    if (normMode === "flight" || normMode === "plane") {
      iconHtml = `<div style="position:relative;width:28px;height:28px;display:grid;place-items:center;border-radius:9999px;background:oklch(0.61 0.18 220);border:2px solid white;color:white;box-shadow:0 2px 8px rgba(0,0,0,.3)">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-1.1-.3-2.3.3-2.7 1.4l-.3.7 7.4 3.7-3.7 3.7-3-.8c-.6-.2-1.2 0-1.6.4l-.4.4 3.7 1.8 1.8 3.7.4-.4c.4-.4.6-1 .4-1.6l-.8-3 3.7-3.7 3.7 7.4.7-.3c1.1-.4 1.7-1.6 1.4-2.7z"/></svg>
      </div>`;
    } else if (normMode === "train") {
      iconHtml = `<div style="position:relative;width:28px;height:28px;display:grid;place-items:center;border-radius:9999px;background:oklch(0.45 0.05 240);border:2px solid white;color:white;box-shadow:0 2px 8px rgba(0,0,0,.3)">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/></svg>
      </div>`;
    } else if (normMode === "bus") {
      iconHtml = `<div style="position:relative;width:28px;height:28px;display:grid;place-items:center;border-radius:9999px;background:oklch(0.51 0.24 280);border:2px solid white;color:white;box-shadow:0 2px 8px rgba(0,0,0,.3)">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h20"/><path d="M20 7v10H4V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/><path d="m6 21 1-3"/><path d="m17 18 1 3"/><circle cx="7.5" cy="14.5" r="1.5"/><circle cx="16.5" cy="14.5" r="1.5"/></svg>
      </div>`;
    } else if (normMode === "cab" || normMode === "car") {
      iconHtml = `<div style="position:relative;width:28px;height:28px;display:grid;place-items:center;border-radius:9999px;background:oklch(0.70 0.19 70);border:2px solid white;color:white;box-shadow:0 2px 8px rgba(0,0,0,.3)">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/><path d="M5 12h14"/><path d="M12 5v7"/></svg>
      </div>`;
    }

    const liveIcon = L.divIcon({
      className: "",
      html: iconHtml,
    });

    if (!liveMarkerRef.current) {
      liveMarkerRef.current = L.marker(current, { icon: liveIcon }).addTo(map).bindTooltip("You are here");
    } else {
      liveMarkerRef.current.setLatLng(current);
      liveMarkerRef.current.setIcon(liveIcon);
    }
  }, [current?.[0], current?.[1], mode]);

  return <div ref={ref} className={className ?? "w-full h-72 rounded-2xl overflow-hidden shadow-card"} />;
}
