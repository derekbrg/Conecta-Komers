import { cubicBezier } from "motion/react";

/** Curva editorial comun: arranque rapido y frenado suave. */
export const EASE_OUT = cubicBezier(0.22, 1, 0.36, 1);

export const REVEAL_DURATION = 0.75;
export const REVEAL_DISTANCE = 44;
