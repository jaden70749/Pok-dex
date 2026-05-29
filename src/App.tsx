import { useEffect, useState, FormEvent } from 'react';
import { Search, Loader2, Moon, Sun, Heart } from 'lucide-react';
import { Pokemon } from './types';
import { fetchAllPokemon } from './lib/pokeapi';
import PokemonCard from './components/PokemonCard';
import PokemonModal from './components/PokemonModal';
import { ALL_TYPES, getKoreanType } from './lib/utils';

export default function App() {
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [displayedPokemon, setDisplayedPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchError, setSearchError] = useState(false);
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('darkMode') === 'true' || 
             (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
    applyFilters(allPokemon, searchTerm, showFavoritesOnly, selectedType);
  }, [favorites, allPokemon, showFavoritesOnly, selectedType]);

  useEffect(() => {
    loadInitialPokemon();
  }, []);

  const loadInitialPokemon = async () => {
    setLoading(true);
    try {
      const list = await fetchAllPokemon();
      setAllPokemon(list);
    } catch (error) {
      console.error('Failed to load pokemon:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (list: Pokemon[], query: string, favOnly: boolean, type: string | null) => {
    const filtered = list.filter(p => {
      const matchSearch = !query || p.name.toLowerCase().includes(query) || (p.korean_name && p.korean_name.includes(query)) || p.id.toString() === query;
      const matchFav = !favOnly || favorites.includes(p.id);
      const matchType = !type || p.types.some(t => t.type.name === type);
      return matchSearch && matchFav && matchType;
    });

    setDisplayedPokemon(filtered);
    setSearchError(filtered.length === 0 && list.length > 0);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    applyFilters(allPokemon, searchTerm.trim().toLowerCase(), showFavoritesOnly, selectedType);
  };

  const clearSearch = () => {
    setSearchTerm('');
    applyFilters(allPokemon, '', showFavoritesOnly, selectedType);
  };

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen pb-12 font-sans selection:bg-red-200 dark:bg-slate-900 transition-colors">
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-red-500 shadow-inner flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border-2 border-white/50 border-t-white bg-red-400 rotate-45"></div>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">포켓몬 도감</h1>
            </div>
            
            <div className="flex items-center gap-2 sm:hidden">
              <button onClick={() => setShowFavoritesOnly(!showFavoritesOnly)} className={`p-2 rounded-full ${showFavoritesOnly ? 'bg-red-100 text-red-500 dark:bg-red-500/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                <Heart className={`w-5 h-5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
              </button>
              <button onClick={() => setIsDark(!isDark)} className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <div className="flex-1 max-w-lg w-full flex items-center gap-3">
             <form onSubmit={handleSearch} className="flex-1 relative">
              <div className="relative flex items-center">
                <Search className="absolute left-3 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    if (e.target.value === '') applyFilters(allPokemon, '', showFavoritesOnly, selectedType);
                  }}
                  placeholder="이름이나 번호로 검색..."
                  className="w-full bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-700 focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:focus:ring-red-500/20 rounded-full py-2.5 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 dark:text-white"
                />
              </div>
             </form>
             
             <button onClick={() => setShowFavoritesOnly(!showFavoritesOnly)} className={`hidden sm:flex items-center justify-center p-2.5 rounded-full transition-colors ${showFavoritesOnly ? 'bg-red-50 text-red-500 dark:bg-red-500/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'}`}>
                <Heart className={`w-5 h-5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
             </button>
             <button onClick={() => setIsDark(!isDark)} className="hidden sm:flex items-center justify-center p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full transition-colors">
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             </button>
          </div>
        </div>
        
        {/* Type Filter Rail */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-800">
           <div className="flex items-center gap-2 pb-1">
             <button
                onClick={() => setSelectedType(null)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${selectedType === null ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'}`}
             >
               전체
             </button>
             {ALL_TYPES.map(type => (
               <button
                 key={type}
                 onClick={() => setSelectedType(type === selectedType ? null : type)}
                 className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border ${type === selectedType ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-900/30 dark:border-red-800/50 dark:text-red-400' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'}`}
               >
                 {getKoreanType(type)}
               </button>
             ))}
           </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        {loading ? (
          <div className="flex flex-col justify-center items-center py-32">
            <Loader2 className="w-10 h-10 text-red-500 animate-spin mb-4" />
            <span className="text-slate-500 dark:text-slate-400 font-medium">전체 도감 데이터를 불러오는 중입니다...</span>
          </div>
        ) : searchError ? (
          <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300 dark:text-slate-500" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-1">결과를 찾을 수 없습니다</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">해당 조건의 포켓몬이 없습니다.</p>
            <button 
              onClick={clearSearch}
              className="mt-6 text-sm font-medium text-red-500 hover:text-red-600 px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 rounded-full transition-colors"
            >
              검색 필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {displayedPokemon.map((pokemon) => (
              <PokemonCard 
                key={pokemon.id} 
                pokemon={pokemon}
                isFavorite={favorites.includes(pokemon.id)}
                onToggleFavorite={() => toggleFavorite(pokemon.id)}
                onClick={(p) => setSelectedPokemonId(p.id)} 
              />
            ))}
          </div>
        )}
      </main>

      <PokemonModal 
        pokemonId={selectedPokemonId} 
        onClose={() => setSelectedPokemonId(null)}
        isFavorite={selectedPokemonId ? favorites.includes(selectedPokemonId) : false}
        onToggleFavorite={selectedPokemonId ? () => toggleFavorite(selectedPokemonId) : undefined}
      />
    </div>
  );
}
