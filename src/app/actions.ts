"use server";

import { getNewRoundData } from '@/lib/pokemon';
import type { Pokemon } from '@/lib/pokemon';

export async function startNewRound(): Promise<{ correctPokemonName: string; options: Pokemon[] }> {
  return getNewRoundData();
}
