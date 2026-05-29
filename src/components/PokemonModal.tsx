import { motion, AnimatePresence } from 'motion/react';
import { X, Leaf, Skull, Droplet, Flame, Zap, Snowflake, Mountain, Wind, Eye, Bug, Circle, Ghost, Shield, Star, Moon, ArrowRight, HelpCircle, Loader2, Heart, ArrowDown } from 'lucide-react';
import { Pokemon } from '../types';
import { capitalize, getTypeColor, getKoreanType } from '../lib/utils';
import { useEffect, useState } from 'react';
import { fetchPokemonDetail, fetchEvolutionChain, EvolutionNode } from '../lib/pokeapi';

interface PokemonModalProps {
  pokemonId: number | null;
  onClose: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const TypeIcon = ({ type }: { type: string }) => {
  switch (type.toLowerCase()) {
    case 'grass': return <Leaf className="w-4 h-4" />;
    case 'poison': return <Skull className="w-4 h-4" />;
    case 'fire': return <Flame className="w-4 h-4" />;
    case 'water': return <Droplet className="w-4 h-4" />;
    case 'electric': return <Zap className="w-4 h-4" />;
    case 'ice': return <Snowflake className="w-4 h-4" />;
    case 'ground':
    case 'rock': return <Mountain className="w-4 h-4" />;
    case 'flying': return <Wind className="w-4 h-4" />;
    case 'psychic': return <Eye className="w-4 h-4" />;
    case 'bug': return <Bug className="w-4 h-4" />;
    case 'ghost': return <Ghost className="w-4 h-4" />;
    case 'steel': return <Shield className="w-4 h-4" />;
    case 'fairy': return <Star className="w-4 h-4" />;
    case 'dark': return <Moon className="w-4 h-4" />;
    default: return <Circle className="w-4 h-4" />;
  }
};

const EvolutionTree = ({ node }: { node: EvolutionNode }) => {
  if (!node) return null;
  const hasChildren = node.evolvesTo && node.evolvesTo.length > 0;
  
  const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${node.id}.png`;

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col items-center bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm min-w-[100px]">
        <div className="w-16 h-16 relative mb-2">
          {node.id ? <img src={imageUrl} alt={node.name} className="w-full h-full object-contain" /> : <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-full" />}
        </div>
        <span className="text-sm font-bold text-slate-700 dark:text-slate-200 capitalize">{node.name}</span>
      </div>
      
      {hasChildren && (
        <div className="flex flex-col items-center mt-2">
          <ArrowDown className="w-5 h-5 text-slate-300 dark:text-slate-600 mb-2" />
          <div className="flex gap-4">
            {node.evolvesTo.map((child, idx) => (
              <EvolutionTree key={idx} node={child} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function PokemonModal({ pokemonId, onClose, isFavorite, onToggleFavorite }: PokemonModalProps) {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(false);
  const [evolutionTree, setEvolutionTree] = useState<EvolutionNode | null>(null);

  useEffect(() => {
    if (pokemonId) {
      setLoading(true);
      document.body.style.overflow = 'hidden';
      fetchPokemonDetail(pokemonId).then(data => {
        setPokemon(data);
        if (data.evolution_chain_url) {
          fetchEvolutionChain(data.evolution_chain_url).then(setEvolutionTree);
        } else {
          setEvolutionTree(null);
        }
        setLoading(false);
      }).catch(err => {
        console.error(err);
        setLoading(false);
      });
    } else {
      setPokemon(null);
      setEvolutionTree(null);
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [pokemonId]);

  if (!pokemonId) return null;

  const imageUrl = pokemon?.sprites.other['official-artwork'].front_default || pokemon?.sprites.front_default;
  const displayName = pokemon ? (pokemon.korean_name || capitalize(pokemon.name)) : '';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           onClick={onClose}
           className="fixed inset-0 bg-slate-900/60 dark:bg-slate-900/80 backdrop-blur-sm"
        />
        <div className="min-h-full flex items-center justify-center p-4 sm:p-6 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            style={{ clipPath: 'polygon(40px 0, 100% 0, 100% 100%, 0 100%, 0 40px)' }}
            className="relative w-full max-w-5xl bg-white dark:bg-slate-900 shadow-2xl z-10 flex flex-col md:flex-row overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 my-8 pointer-events-auto"
          >
          {/* Action buttons */}
          <div className="absolute top-6 right-6 flex items-center gap-3 z-20">
            {onToggleFavorite && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite();
                }}
                className="text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur rounded-full p-2"
              >
                <Heart className={`w-6 h-6 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur rounded-full p-2"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {loading || !pokemon ? (
            <div className="w-full h-[500px] flex flex-col items-center justify-center bg-white dark:bg-slate-900">
              <Loader2 className="w-10 h-10 text-red-500 animate-spin mb-4" />
              <span className="text-slate-500 dark:text-slate-400 font-medium tracking-wide">포켓몬 데이터를 불러오는 중...</span>
            </div>
          ) : (
            <>
          {/* Left: Image Side */}
          <div className="w-full md:w-[40%] p-8 flex items-center justify-center bg-white dark:bg-slate-800/50">
            <div className="w-64 h-64 md:w-full md:h-full max-w-sm max-h-[400px] relative">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={displayName}
                  className="w-full h-full object-contain drop-shadow-xl"
                />
              ) : (
                <div className="w-full h-full bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500">
                  이미지 없음
                </div>
              )}
            </div>
          </div>

          {/* Right: Info Side */}
          <div className="w-full md:w-[60%] p-8 md:pl-8 flex flex-col justify-center bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-l border-slate-100 dark:border-slate-800/50">
            <div className="mb-2 text-slate-500 dark:text-slate-400 font-medium tracking-wider">
              No.{String(pokemon.id).padStart(4, '0')}
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight text-slate-900 dark:text-white">
              {displayName}
            </h2>

            <div className="inline-flex items-center gap-2 bg-[#a3e635] text-white px-4 py-1.5 rounded-full font-bold text-sm w-max mb-6">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8z"/>
              </svg>
              Pokémon LEGENDS Z-A
            </div>

            <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-8 text-lg font-medium">
              {pokemon.flavor_text || '데이터가 없습니다.'}
            </p>

            {/* Data Grid */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-slate-50 dark:bg-slate-800/30 mb-8">
              <div className="grid grid-cols-3 gap-6 mb-6 inline-grid w-full">
                <div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm font-semibold mb-2">타입</div>
                  <div className="flex gap-2">
                    {pokemon.types.map((typeInfo) => (
                      <div key={typeInfo.type.name} className="flex flex-col items-center">
                         <div className={`${getTypeColor(typeInfo.type.name)} text-white w-8 h-8 rounded-lg flex items-center justify-center mb-1`}>
                            <TypeIcon type={typeInfo.type.name} />
                         </div>
                         <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{getKoreanType(typeInfo.type.name)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm font-semibold mb-2">키</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">{pokemon.height / 10}m</div>
                </div>
                <div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm font-semibold mb-2">분류</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">{pokemon.genus || '-'}</div>
                </div>
              </div>

              <div className="w-full h-px bg-slate-200 dark:bg-slate-700 mb-6"></div>

              <div className="grid grid-cols-3 gap-6 inline-grid w-full">
                <div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm font-semibold mb-2">성별</div>
                  <div className="flex items-center gap-2 text-xl">
                    <span className="text-blue-500 font-bold">♂</span>
                    <span className="text-pink-500 font-bold">♀</span>
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm font-semibold mb-2">몸무게</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">{pokemon.weight / 10}kg</div>
                </div>
                <div>
                  <div className="text-slate-400 dark:text-slate-500 text-sm font-semibold mb-2">특성</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                    {pokemon.korean_abilities?.[0] || '-'}
                    {pokemon.korean_abilities?.[0] && <HelpCircle className="w-4 h-4 text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-700 rounded-full fill-slate-800 dark:fill-slate-200 text-white dark:text-slate-900" />}
                  </div>
                </div>
              </div>
            </div>

            {/* Evolution Tree rendering if data exists */}
            {evolutionTree && evolutionTree.evolvesTo.length > 0 && (
              <div className="mb-8">
                 <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">진화 트리</h3>
                 <div className="overflow-x-auto pb-4">
                   <div className="flex justify-center border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-slate-50 dark:bg-slate-800/30">
                     <EvolutionTree node={evolutionTree} />
                   </div>
                 </div>
              </div>
            )}

            {/* Red Action Button */}
            <div className="flex justify-start">
              <button className="w-full sm:w-max px-12 bg-[#df3840] hover:bg-[#c93138] text-white py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2 shadow-md transform skew-x-[-10deg]">
                <div className="skew-x-[10deg] flex items-center gap-2">
                  {displayName} 상품 보러가기 <ArrowRight className="w-5 h-5" />
                </div>
              </button>
            </div>

          </div>
          </>
          )}
        </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
