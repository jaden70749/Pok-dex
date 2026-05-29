export const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    normal: 'bg-stone-400',
    fire: 'bg-red-500',
    water: 'bg-blue-500',
    electric: 'bg-yellow-400',
    grass: 'bg-green-500',
    ice: 'bg-cyan-300',
    fighting: 'bg-orange-700',
    poison: 'bg-purple-500',
    ground: 'bg-amber-600',
    flying: 'bg-indigo-300',
    psychic: 'bg-pink-500',
    bug: 'bg-lime-500',
    rock: 'bg-yellow-700',
    ghost: 'bg-violet-700',
    dragon: 'bg-indigo-600',
    dark: 'bg-slate-800',
    steel: 'bg-slate-400',
    fairy: 'bg-pink-300',
  };
  return colors[type.toLowerCase()] || 'bg-gray-400';
};

export const getKoreanType = (type: string) => {
  const types: Record<string, string> = {
    normal: '노말',
    fire: '불꽃',
    water: '물',
    electric: '전기',
    grass: '풀',
    ice: '얼음',
    fighting: '격투',
    poison: '독',
    ground: '땅',
    flying: '비행',
    psychic: '에스파',
    bug: '벌레',
    rock: '바위',
    ghost: '고스트',
    dragon: '드래곤',
    dark: '악',
    steel: '강철',
    fairy: '페어리',
  };
  return types[type.toLowerCase()] || type;
};

export const ALL_TYPES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
];

export const capitalize = (str: string) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};
