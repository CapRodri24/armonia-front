import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** «15 de marzo de 2026» / «March 15, 2026», sin pasar por la zona horaria. */
export const fechaLarga = (iso: string, es: boolean) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(es ? "es-BO" : "en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
