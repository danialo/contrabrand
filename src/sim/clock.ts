// M2.5a — the world clock. Playtest finding S1: deals were free actions, so one batch
// could be micro-sold ~35 times with no time passing — the money printer. Now every
// handoff takes time: DEALS_PER_DAY deals roll the day, and days are when streets cool,
// markets digest, and patterns age. Cooking and laying low each consume a full day.

import { cookTick, type HeatState } from "./heat";
import { tickMarket, type Market } from "./market";

export const DEALS_PER_DAY = 3;

export interface WorldClock {
  day: number;
  dealsToday: number;
}

export function newClock(): WorldClock {
  return { day: 1, dealsToday: 0 };
}

function rollDay(clock: WorldClock, heat: HeatState, market: Market): void {
  clock.day++;
  clock.dealsToday = 0;
  cookTick(heat);
  tickMarket(market);
}

/** A deal (successful or blown — the handoff took the time either way). Returns true if the day rolled. */
export function dealTick(clock: WorldClock, heat: HeatState, market: Market): boolean {
  clock.dealsToday++;
  if (clock.dealsToday >= DEALS_PER_DAY) {
    rollDay(clock, heat, market);
    return true;
  }
  return false;
}

/** A full day spent: cooking a batch, or laying low. */
export function dayTick(clock: WorldClock, heat: HeatState, market: Market): void {
  rollDay(clock, heat, market);
}
