import { clsx, type ClassValue } from "clsx";

/** Une clases condicionales en un solo string. */
export function cn(...values: ClassValue[]): string {
  return clsx(values);
}
