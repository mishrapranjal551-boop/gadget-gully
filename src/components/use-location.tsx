"use client";
import { useState } from "react";
import { call } from "@/lib/client";
import { useReady } from "@/lib/ready";
import { Icon, Spinner } from "./icons";

const PROBLEMS: Record<number, string> = {
  1: "Location is blocked for this site. Allow it in your browser, or type your city and pincode.",
  2: "Your device couldn't find its location. Type your city and pincode.",
  3: "Finding your location took too long. Try again, or type your city and pincode.",
};

export function UseLocation({ onFound }: { onFound: (found: { city: string | null; pincode: string | null }) => void }) {
  const [state, setState] = useState<{ busy?: boolean; text?: string; bad?: boolean }>({}), ready = useReady();
  async function find() {
    if (!navigator.geolocation) return setState({ text: PROBLEMS[2], bad: true });
    setState({ busy: true });
    try {
      const { coords } = await new Promise<GeolocationPosition>((done, fail) => navigator.geolocation.getCurrentPosition(done, fail, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 }));
      const { data, error } = await call<{ city: string | null; pincode: string | null }>("/api/location", "POST", { latitude: coords.latitude, longitude: coords.longitude });
      if (!data) return setState({ text: error, bad: true });
      onFound(data);
      setState({ text: !data.pincode ? "City filled in. Type your pincode." : !data.city ? "Pincode filled in. Type your city." : "City and pincode filled in. Check that they are right." });
    } catch (problem) {
      setState({ text: PROBLEMS[(problem as GeolocationPositionError).code] ?? PROBLEMS[2], bad: true });
    }
  }
  return (
    <div className="sm:col-span-2">
      <button type="button" className="btn btn-line" disabled={state.busy || !ready} onClick={find}>{state.busy ? <Spinner /> : <span className="text-accent"><Icon name="pin" /></span>}{state.busy ? "Finding your location" : "Use my location"}</button>
      <p role="status" className={`mt-2 font-semibold empty:hidden ${state.bad ? "text-bad" : "text-ok-dark"}`}>{state.text}</p>
      <p className="mt-2 text-sm text-soft">Your position is sent to <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> to find the city and pincode. We don&apos;t save it.</p>
    </div>
  );
}
