export interface PokemonType {
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonAbility {
  ability: {
    name: string;
    url: string;
  };
  is_hidden: boolean;
}

export interface Pokemon {
  id: number;
  name: string;
  korean_name?: string;
  flavor_text?: string;
  genus?: string;
  sprites: {
    other: {
      'official-artwork': {
        front_default: string | null;
      };
    };
    front_default: string | null;
  };
  types: PokemonType[];
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
  height: number;
  weight: number;
  abilities: PokemonAbility[];
  korean_abilities?: string[];
  evolution_chain_url?: string;
}
