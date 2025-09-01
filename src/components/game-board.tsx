"use client";

import { useState, useTransition } from 'react';
import { PokemonCard } from './pokemon-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Pokemon } from '@/lib/pokemon';
import { getNewRoundData } from '@/lib/pokemon';
import { observeCardSelection } from '@/ai/flows/match-activation-tool';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

async function startNewRound(): Promise<{ correctPokemonName: string; options: Pokemon[] }> {
  "use server";
  return getNewRoundData();
}

type GameBoardProps = {
  initialName: string;
  initialOptions: Pokemon[];
};

export function GameBoard({ initialName, initialOptions }: GameBoardProps) {
  const [score, setScore] = useState(0);
  const [pokemonName, setPokemonName] = useState(initialName);
  const [options, setOptions] = useState<Pokemon[]>(initialOptions);
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);
  const [matchResult, setMatchResult] = useState<'correct' | 'incorrect' | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isMatchButtonActive, setIsMatchButtonActive] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleCardSelect = async (pokemonId: number) => {
    if (isRevealed) return;

    setSelectedCardId(pokemonId);
    setMatchResult(null);
    try {
      const { activateMatchButton } = await observeCardSelection({ isCardSelected: true });
      setIsMatchButtonActive(activateMatchButton);
    } catch (error) {
      console.error("AI flow error:", error);
      // Fallback in case AI fails
      setIsMatchButtonActive(true);
    }
  };

  const handleMatch = () => {
    if (selectedCardId === null) return;

    const correctPokemon = options.find(p => p.name.charAt(0).toUpperCase() + p.name.slice(1) === pokemonName);
    
    if (correctPokemon && selectedCardId === correctPokemon.id) {
      setMatchResult('correct');
      setScore(prevScore => prevScore + 1);
    } else {
      setMatchResult('incorrect');
    }
    setIsRevealed(true);
    setIsMatchButtonActive(false);
  };

  const loadNextRound = () => {
    startTransition(async () => {
      const { correctPokemonName, options } = await startNewRound();
      setPokemonName(correctPokemonName);
      setOptions(options);
      setSelectedCardId(null);
      setMatchResult(null);
      setIsRevealed(false);
      setIsMatchButtonActive(false);
    });
  };

  const handleNewGame = () => {
    setScore(0);
    loadNextRound();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground p-4 md:p-8">
      <header className="flex justify-between items-center mb-8 w-full">
        <Button variant="outline" className="text-lg font-bold border-2 border-primary" onClick={handleNewGame}>
          Juego Nuevo
        </Button>
        <Card className="p-3 shadow-lg">
            <p className="text-xl font-bold text-primary">PUNTOS: {score}</p>
        </Card>
      </header>
      
      <main className="flex-grow flex flex-col items-center justify-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-12 capitalize text-center font-headline">
          {isPending ? <Loader2 className="animate-spin h-12 w-12" /> : pokemonName}
        </h1>

        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-8">
          {options.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              isSelected={selectedCardId === pokemon.id}
              onSelect={() => handleCardSelect(pokemon.id)}
              matchResult={matchResult}
              isRevealed={isRevealed}
            />
          ))}
        </div>
      </main>
      
      <footer className="flex justify-end items-center gap-4 py-4">
        <Button
          onClick={loadNextRound}
          disabled={!isRevealed || isPending}
          className="bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
          size="lg"
        >
          {isPending ? 'Siguiente...' : 'Siguiente'}
        </Button>
        <Button
          onClick={handleMatch}
          disabled={!isMatchButtonActive || isRevealed || isPending}
          size="lg"
          className={cn(
            'transition-colors disabled:opacity-50',
            isMatchButtonActive
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-secondary text-secondary-foreground'
          )}
        >
          Match
        </Button>
      </footer>
    </div>
  );
}
