import { Pokemon } from '../types';

const BASE_URL = 'https://pokeapi.co/api/v2';

export async function fetchPokemonDetail(url: string | number): Promise<Pokemon> {
  const isUrl = typeof url === 'string' && url.startsWith('http');
  const targetUrl = isUrl ? url : `${BASE_URL}/pokemon/${url}`;
  
  const res = await fetch(targetUrl);
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);
  const pokemonData = await res.json();
  
  try {
    const speciesRes = await fetch(pokemonData.species.url);
    if (speciesRes.ok) {
      const speciesData = await speciesRes.json();
      const koNameEntry = speciesData.names.find((n: any) => n.language.name === 'ko');
      if (koNameEntry) {
        pokemonData.korean_name = koNameEntry.name;
      }
      const koFlavorText = speciesData.flavor_text_entries.find((f: any) => f.language.name === 'ko');
      if (koFlavorText) {
        pokemonData.flavor_text = koFlavorText.flavor_text.replace(/[\n\f\r]/g, ' ');
      }
      const koGenus = speciesData.genera.find((g: any) => g.language.name === 'ko');
      if (koGenus) {
        pokemonData.genus = koGenus.genus;
      }
      if (speciesData.evolution_chain?.url) {
        pokemonData.evolution_chain_url = speciesData.evolution_chain.url;
      }
    }
  } catch (e) {
    console.error(e);
  }

  pokemonData.korean_abilities = [];
  for (const ability of pokemonData.abilities || []) {
    try {
      const abilityRes = await fetch(ability.ability.url);
      if (abilityRes.ok) {
        const abilityData = await abilityRes.json();
        const koAbility = abilityData.names.find((n: any) => n.language.name === 'ko');
        if (koAbility) {
          pokemonData.korean_abilities.push(koAbility.name);
        } else {
          pokemonData.korean_abilities.push(ability.ability.name);
        }
      }
    } catch (e) {
      pokemonData.korean_abilities.push(ability.ability.name);
    }
  }

  return pokemonData;
}

export interface EvolutionNode {
  id: number;
  name: string;
  evolvesTo: EvolutionNode[];
}

export async function fetchEvolutionChain(url: string): Promise<EvolutionNode | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    
    async function parseNode(node: any): Promise<EvolutionNode> {
      const speciesUrl = node.species.url;
      const idMatches = speciesUrl.match(/\/(\d+)\/$/);
      const id = idMatches ? parseInt(idMatches[1], 10) : 0;
      
      let koreanName = node.species.name;
      try {
        const sRes = await fetch(speciesUrl);
        const sData = await sRes.json();
        const koName = sData.names.find((n: any) => n.language.name === 'ko');
        if (koName) koreanName = koName.name;
      } catch (e) {}
      
      const evolvesTo = await Promise.all(node.evolves_to.map(parseNode));

      return {
        id,
        name: koreanName,
        evolvesTo,
      };
    }
    
    return await parseNode(data.chain);
  } catch (error) {
    console.error("Failed to fetch evolution chain", error);
    return null;
  }
}

export async function fetchAllPokemon(): Promise<Pokemon[]> {
  const graphqlQuery = `
    query {
      pokemon_v2_pokemon(where: {id: {_lte: 1025}}, order_by: {id: asc}) {
        id
        name
        pokemon_v2_pokemontypes {
          pokemon_v2_type {
            name
          }
        }
        pokemon_v2_pokemonspecy {
          pokemon_v2_pokemonspeciesnames(where: {language_id: {_eq: 3}}) {
            name
          }
        }
      }
    }
  `;
  const res = await fetch('https://beta.pokeapi.co/graphql/v1beta', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: graphqlQuery })
  });
  const data = await res.json();
  
  return data.data.pokemon_v2_pokemon.map((p: any) => {
    const types = p.pokemon_v2_pokemontypes.map((t: any) => ({
      type: { name: t.pokemon_v2_type.name, url: '' }
    }));
    
    const krNameObj = p.pokemon_v2_pokemonspecy?.pokemon_v2_pokemonspeciesnames?.[0];
    
    return {
      id: p.id,
      name: p.name,
      korean_name: krNameObj?.name,
      types: types,
      sprites: {
        front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`,
        other: {
          'official-artwork': {
            front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`
          }
        }
      },
      stats: [],
      height: 0,
      weight: 0,
      abilities: [],
      korean_abilities: []
    } as Pokemon;
  });
}
