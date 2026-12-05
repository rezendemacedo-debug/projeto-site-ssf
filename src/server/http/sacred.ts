import "server-only";
import { EDITORIAL_POLICY } from "@/content/editorial-policy";
import { DEFAULT_CITY } from "@/domain/cities";
import { calendarService } from "../container";
import type { FormState } from "./form";

/** A pausa de Shabat e Yom Tov vale também no servidor, não só na tela. */
export function sacredPause() {
  return EDITORIAL_POLICY.pauseOnSacredTime && calendarService.isSacredTime(DEFAULT_CITY);
}

export const SACRED_PAUSED: FormState = { message: "Este serviço está suspenso durante Shabat e Yom Tov e volta após a havdalá." };
