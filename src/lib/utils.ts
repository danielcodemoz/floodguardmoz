import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCoord(lat: number, lng: number, digits = 3) {
  return `${lat.toFixed(digits)}, ${lng.toFixed(digits)}`;
}
