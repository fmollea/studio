export type Pokemon = {
  id: number;
  name: string;
  image: string;
};

// The total number of Pokemon in the official artwork assets is smaller than the total number of species.
// Let's cap it at a reasonable number where we know artwork exists. Generation 8 has up to 898.
const MAX_POKEMON_ID = 898;

function getRandomPokemonId(): number {
  return Math.floor(Math.random() * MAX_POKEMON_ID) + 1;
}

async function getPokemonById(id: number): Promise<Pokemon> {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!response.ok) {
        // Fallback for missing pokemon to avoid crashing
        console.error(`Failed to fetch pokemon with id: ${id}, fetching Bulbasaur as fallback.`);
        return getPokemonById(1);
    }
    const data = await response.json();
    if (!data.sprites.other['official-artwork'].front_default) {
        console.error(`Missing official-artwork for pokemon id: ${id}, fetching Bulbasaur as fallback.`);
        return getPokemonById(1);
    }

    return {
      id: data.id,
      name: data.name,
      image: data.sprites.other['official-artwork'].front_default,
    };
  } catch (error) {
    console.error(`Error fetching pokemon with id: ${id}`, error);
    // On network error or other issues, fetch a default pokemon.
    return getPokemonById(1);
  }
}

export async function getNewRoundData(): Promise<{ correctPokemonName: string; options: Pokemon[] }> {
  const pokemonIds = new Set<number>();
  while (pokemonIds.size < 3) {
    pokemonIds.add(getRandomPokemonId());
  }

  const pokemonPromises = Array.from(pokemonIds).map(id => getPokemonById(id));
  const options = await Promise.all(pokemonPromises);

  // Shuffle the options to make the position random
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  
  const correctPokemon = options[Math.floor(Math.random() * options.length)];
  const correctPokemonName = correctPokemon.name.charAt(0).toUpperCase() + correctPokemon.name.slice(1);

  return { correctPokemonName, options };
}
