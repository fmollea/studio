"use client";

import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Pokemon } from '@/lib/pokemon';
import { Card, CardContent } from '@/components/ui/card';

type PokemonCardProps = {
  pokemon: Pokemon;
  isSelected: boolean;
  onSelect: () => void;
  matchResult: 'correct' | 'incorrect' | null;
  isRevealed: boolean;
};

export function PokemonCard({
  pokemon,
  isSelected,
  onSelect,
  matchResult,
  isRevealed,
}: PokemonCardProps) {
  const borderClass = isSelected
    ? matchResult === 'correct'
      ? 'border-green-500'
      : matchResult === 'incorrect'
      ? 'border-red-500'
      : 'border-primary'
    : 'border-transparent';

  return (
    <Card
      onClick={!isRevealed ? onSelect : undefined}
      className={cn(
        'transform transition-all duration-300 shadow-lg',
        !isRevealed && 'cursor-pointer hover:scale-105 hover:shadow-2xl',
        'border-4',
        borderClass,
        isRevealed && !isSelected && 'opacity-60 scale-95',
        isRevealed && 'cursor-default'
      )}
    >
      <CardContent className="p-4 flex items-center justify-center aspect-square relative">
        {pokemon.image ? (
            <Image
            src={pokemon.image}
            alt={pokemon.name}
            fill
            className="object-contain p-4"
            sizes="(max-width: 768px) 90vw, (max-width: 1200px) 30vw, 25vw"
            data-ai-hint="pokemon character"
            />
        ) : (
            <div className="flex items-center justify-center h-full w-full bg-muted rounded-md">
                <p className="text-muted-foreground">No image</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
