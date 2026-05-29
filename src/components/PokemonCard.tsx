import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { Pokemon } from '../types';
import { capitalize, getTypeColor, getKoreanType } from '../lib/utils';

interface PokemonCardProps {
  pokemon: Pokemon;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClick: (pokemon: Pokemon) => void;
}

export default function PokemonCard({ pokemon, isFavorite, onToggleFavorite, onClick }: PokemonCardProps) {
  const imageUrl = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;
  const mainTypeColor = getTypeColor(pokemon.types[0].type.name);
  const displayName = pokemon.korean_name || capitalize(pokemon.name);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(pokemon)}
      className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-slate-100 dark:border-slate-700 flex flex-col items-center relative overflow-hidden group"
    >
      <div className={`absolute top-0 w-full h-1/3 ${mainTypeColor} opacity-10 dark:opacity-20 rounded-t-2xl`} />
      
      <span className="absolute top-3 left-3 text-xs font-mono font-medium text-slate-400 dark:text-slate-500">
        No.{String(pokemon.id).padStart(4, '0')}
      </span>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        className="absolute top-3 right-3 z-20 text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors focus:outline-none"
      >
        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
      </button>

      <div className="w-24 h-24 mt-4 relative z-10">
        {imageUrl ? (
          <img src={imageUrl} alt={displayName} className="w-full h-full object-contain drop-shadow" loading="lazy" />
        ) : (
          <div className="w-full h-full bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
            <span className="text-slate-300 dark:text-slate-500 text-xs text-center px-1">No Image</span>
          </div>
        )}
      </div>

      <h3 className="font-semibold text-slate-800 dark:text-white mt-4 text-lg">
        {displayName}
      </h3>

      <div className="flex gap-2 mt-2 z-10">
        {pokemon.types.map((typeInfo) => (
          <span
            key={typeInfo.type.name}
            className={`${getTypeColor(typeInfo.type.name)} text-white text-[10px] font-bold py-1 px-2.5 rounded-sm`}
          >
            {getKoreanType(typeInfo.type.name)}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
