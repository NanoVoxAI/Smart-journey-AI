const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

export type ChatHistoryItem = { role: "user" | "assistant"; content: string };

export type PlanTripResult = {
  user_request: { source: string; destination: string; budget: number; priority: string };
  assistant_response: string;
  ai?: { provider?: string; model?: string; fallback?: boolean };
  safety: { safety_score?: number; risk_level?: string; status?: string; message?: string };
  travel_plan: {
    trip_id: string;
    recommended_plan: {
      transport: Record<string, unknown> & { mode: string; cost: number; duration: string };
      stay: { name: string; category: string; cost: number; rating: number };
      total_cost: number;
    };
    alternative_plans: Array<Record<string, unknown> & { transport: string; cost: number; duration: string }>;
    itinerary: Array<{ time: string; activity: string }>;
  };
};

export type ChatResponse = {
  reply: string;
  action: "general_chat" | "help" | "need_details" | "trip_planned";
  trip_context: Record<string, unknown>;
  missing?: string[];
  plan?: PlanTripResult;
  ai: { model?: string; fallback?: boolean; provider?: string };
};

export async function sendChat(payload: {
  message: string;
  history: ChatHistoryItem[];
  trip_context: Record<string, unknown>;
}): Promise<ChatResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Backend is offline. Start run_backend.bat and confirm http://127.0.0.1:8000/health opens.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.detail ?? `Backend error (${response.status}).`);
  return data as ChatResponse;
}

export async function getAiStatus(): Promise<{ available: boolean; model: string; reason?: string }> {
  const response = await fetch(`${API_BASE_URL}/ai/status`);
  if (!response.ok) throw new Error("Unable to read AI status");
  return response.json();
}
