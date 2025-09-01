import { getNewRoundData } from '@/lib/pokemon';
import { GameBoard } from '@/components/game-board';

export default async function Home() {
  const { correctPokemonName, options } = await getNewRoundData();

  return (
    <GameBoard
      initialName={correctPokemonName}
      initialOptions={options}
    />
  );
}
