"use client";

import { useCallback, useEffect, useState } from "react";

export type GeoState =
  | { status: "idle" | "pending"; lat?: undefined; lng?: undefined; error?: undefined }
  | { status: "denied" | "error"; lat?: undefined; lng?: undefined; error: string }
  | { status: "ready"; lat: number; lng: number; error?: undefined };

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ status: "idle" });

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ status: "error", error: "Geolocation unsupported" });
      return;
    }
    setState({ status: "pending" });
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          status: "ready",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      (err) =>
        setState({
          status: err.code === err.PERMISSION_DENIED ? "denied" : "error",
          error: err.message || "Unable to read GPS",
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }, []);

  useEffect(() => {
    request();
  }, [request]);

  return { ...state, refresh: request };
}
