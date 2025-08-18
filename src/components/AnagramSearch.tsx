import { useState } from 'react';

interface SearchResult {
  score: number;
  text: string;
}

interface SearchState {
  results: SearchResult[];
  loading: boolean;
  error: string | null;
  computationExceeded: boolean;
  nextComputeLimit?: number;
  hasSearched: boolean;
  currentPage: number;
}

export default function AnagramSearch() {
  const [query, setQuery] = useState('');
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [showAllResults, setShowAllResults] = useState(false);
  const [searchState, setSearchState] = useState<SearchState>({
    results: [],
    loading: false,
    error: null,
    computationExceeded: false,
    hasSearched: false,
    currentPage: 1,
  });

  const normalizeAnagramInput = (input: string): string => {
    // Remove whitespace and normalize for anagram search
    const cleaned = input.replace(/\s+/g, '').toLowerCase();
    return `<${cleaned}>`;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearchState({ results: [], loading: true, error: null, computationExceeded: false, hasSearched: true, currentPage: 1 });

    try {
      const searchQuery = isAdvancedMode ? query : normalizeAnagramInput(query);
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setSearchState({
        results: data.results || [],
        loading: false,
        error: data.error || null,
        computationExceeded: data.computationExceeded || false,
        nextComputeLimit: data.nextComputeLimit,
        hasSearched: true,
        currentPage: 1,
      });
    } catch (error) {
      setSearchState({
        results: [],
        loading: false,
        error: 'Failed to search. Please try again.',
        computationExceeded: false,
        hasSearched: true,
        currentPage: 1,
      });
    }
  };

  const handleTryHarder = async () => {
    if (!searchState.nextComputeLimit) return;
    
    setSearchState(prev => ({ ...prev, loading: true, computationExceeded: false }));
    
    try {
      const searchQuery = isAdvancedMode ? query : normalizeAnagramInput(query);
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: searchQuery, 
          computeLimit: searchState.nextComputeLimit 
        }),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setSearchState({
        results: data.results || [],
        loading: false,
        error: data.error || null,
        computationExceeded: data.computationExceeded || false,
        nextComputeLimit: data.nextComputeLimit,
        hasSearched: true,
        currentPage: 1,
      });
    } catch (error) {
      setSearchState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to search. Please try again.',
        computationExceeded: false,
        hasSearched: true,
        currentPage: 1,
      }));
    }
  };

  const RESULTS_PER_PAGE = 20;
  
  const getPaginatedResults = () => {
    if (showAllResults) {
      return searchState.results;
    }
    const startIndex = (searchState.currentPage - 1) * RESULTS_PER_PAGE;
    const endIndex = startIndex + RESULTS_PER_PAGE;
    return searchState.results.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    return Math.ceil(searchState.results.length / RESULTS_PER_PAGE);
  };

  const handlePageChange = (page: number) => {
    setSearchState(prev => ({ ...prev, currentPage: page }));
  };

  return (
    <div className="w-full px-4">
      {/* Header Section - Dabney House Style */}
      <div className="text-center space-y-8 py-12">
        <div className="space-y-6">
          <h1 
            className="text-5xl lg:text-7xl font-bold -rotate-[2deg]"
            style={{ fontFamily: 'var(--font-family-doto)' }}
          >
            Anagram Solver
          </h1>
          <div className="rotate-[1.5deg]">
            <p className="text-xl lg:text-3xl font-medium bg-darb-600/80 px-6 py-3 rounded-lg inline-block">
              <em>Almost, but not quite, entirely unlike tea.</em>
            </p>
          </div>
        </div>
        <p className="text-lg text-muted-foreground max-w-[65ch] mx-auto -rotate-[0.5deg]">
          Find anagrams and word patterns using Nutrimatic's Wikipedia-derived dictionary.
          Results are ordered by frequency of occurrence.
        </p>
      </div>

      {/* Mode Toggle - Clean and Usable */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-lg bg-darb-600 p-2 shadow-lg">
          <button
            type="button"
            onClick={() => setIsAdvancedMode(false)}
            className={`px-6 py-3 text-lg font-medium rounded-md transition-all ${
              !isAdvancedMode
                ? 'bg-cream-text text-darb-700 shadow-md'
                : 'text-cream-text bg-darb-700/30 hover:bg-darb-400/60'
            }`}
          >
            Simple Anagram
          </button>
          <button
            type="button"
            onClick={() => setIsAdvancedMode(true)}
            className={`px-6 py-3 text-lg font-medium rounded-md transition-all ${
              isAdvancedMode
                ? 'bg-cream-text text-darb-700 shadow-md'
                : 'text-cream-text bg-darb-700/30 hover:bg-darb-400/60'
            }`}
          >
            Advanced Syntax
          </button>
        </div>
      </div>

      {/* Search Form - Dabney Style */}
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSearch} className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAdvancedMode
                  ? 'Enter Nutrimatic expression (e.g., "C*aC*eC*iC*oC*uC*yC*")'
                  : 'Enter letters to find anagrams (e.g., "listen")'
              }
              className="flex-1 px-6 py-4 text-xl bg-darb-600 border-2 border-darb-500 rounded-lg text-cream-text placeholder:text-darb-300 focus:border-cream-text focus:outline-none transform hover:scale-[1.02] transition-all"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              disabled={searchState.loading}
            />
            <button
              type="submit"
              disabled={searchState.loading || !query.trim()}
              className="px-8 py-4 text-xl font-bold bg-cream-text text-darb-700 rounded-lg transform hover:scale-110 hover:rotate-[2deg] transition-all shadow-lg disabled:opacity-50 disabled:transform-none"
              style={{ fontFamily: 'var(--font-family-doto)' }}
            >
              {searchState.loading ? 'Searching...' : 'Search'}
            </button>
          </div>

        {/* Input Help */}
        <div className="text-sm text-darb-300 bg-darb-600/30 rounded-lg p-4 max-w-4xl mx-auto">
          {isAdvancedMode ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-cream-text mb-2">Syntax Reference:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                  <div><code className="bg-darb-700 px-1 rounded">a-z, 0-9, space</code> - literal match</div>
                  <div><code className="bg-darb-700 px-1 rounded">[], (), {}, |, ., ?, *, +</code> - same as regexp</div>
                  <div><code className="bg-darb-700 px-1 rounded">"expr"</code> - forbid word breaks without space/hyphen</div>
                  <div><code className="bg-darb-700 px-1 rounded">expr&expr</code> - both expressions must match</div>
                  <div><code className="bg-darb-700 px-1 rounded">&lt;aaagmnr&gt;</code> - anagram of contents</div>
                  <div><code className="bg-darb-700 px-1 rounded">_ (underscore)</code> - alphanumeric: [a-z0-9]</div>
                  <div><code className="bg-darb-700 px-1 rounded"># (number sign)</code> - digit: [0-9]</div>
                  <div><code className="bg-darb-700 px-1 rounded">- (hyphen)</code> - optional space</div>
                  <div><code className="bg-darb-700 px-1 rounded">A</code> - alphabetic: [a-z]</div>
                  <div><code className="bg-darb-700 px-1 rounded">C</code> - consonant (including y)</div>
                  <div><code className="bg-darb-700 px-1 rounded">V</code> - vowel ([aeiou], not y)</div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-cream-text mb-2">Examples:</h3>
                <div className="space-y-1">
                  <div><code className="bg-darb-700 px-1 rounded">"C*aC*eC*iC*oC*uC*yC*"</code> → facetiously</div>
                  <div><code className="bg-darb-700 px-1 rounded">867-####</code> → for a good time call</div>
                  <div><code className="bg-darb-700 px-1 rounded">"_ ___ ___ _*burger"</code> → lol</div>
                </div>
              </div>
              <p className="text-xs">
                <a href="/usage.html" className="text-chart-1 hover:underline">
                  Full usage guide with detailed examples →
                </a>
              </p>
            </div>
          ) : (
            <p>
              Simple mode: Enter any letters and we'll find anagrams automatically.
              Spaces and punctuation are ignored.
            </p>
          )}
        </div>
        </form>
      </div>

      {/* Results - Dabney Style */}
      {searchState.error && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-900/50 border-2 border-red-700 rounded-lg p-6 backdrop-blur">
            <p className="text-red-200 font-medium text-lg">
              {searchState.error}
            </p>
          </div>
        </div>
      )}


      {searchState.results.length > 0 && (
        <div className="max-w-6xl mx-auto">
          <div className="bg-darb-600/80 border-2 border-darb-500 rounded-lg p-8 backdrop-blur shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-center flex-1" style={{ fontFamily: 'var(--font-family-doto)' }}>
                Results ({searchState.results.length})
              </h2>
              {searchState.results.length > RESULTS_PER_PAGE && (
                <button
                  onClick={() => setShowAllResults(!showAllResults)}
                  className="px-4 py-2 bg-darb-700 text-cream-text rounded-lg hover:bg-darb-600 transition-all text-sm"
                >
                  {showAllResults ? 'Paginate' : 'Show All'}
                </button>
              )}
            </div>
            
            <div className="space-y-2 mb-6">
              {getPaginatedResults().map((result, index) => (
                <div
                  key={index}
                  className="text-lg leading-relaxed p-3 hover:bg-darb-500/50 rounded transition-all"
                >
                  {result.text}
                </div>
              ))}
            </div>

            {/* Pagination - Only show when not showing all results */}
            {!showAllResults && getTotalPages() > 1 && (
              <div className="flex justify-center items-center gap-4 pt-4 border-t border-darb-500">
                <button
                  onClick={() => handlePageChange(searchState.currentPage - 1)}
                  disabled={searchState.currentPage === 1}
                  className="px-4 py-2 bg-darb-700 text-cream-text rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-darb-600 transition-all"
                >
                  ← Previous
                </button>
                
                <span className="text-cream-text font-medium">
                  Page {searchState.currentPage} of {getTotalPages()}
                </span>
                
                <button
                  onClick={() => handlePageChange(searchState.currentPage + 1)}
                  disabled={searchState.currentPage === getTotalPages()}
                  className="px-4 py-2 bg-darb-700 text-cream-text rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-darb-600 transition-all"
                >
                  Next →
                </button>
              </div>
            )}

            {/* Try Harder Button */}
            {searchState.computationExceeded && searchState.nextComputeLimit && (
              showAllResults || searchState.currentPage === getTotalPages()
            ) && (
              <div className="pt-4 border-t border-darb-500 text-center">
                <p className="text-yellow-200 font-medium text-lg mb-4">
                  Computation limit reached.
                </p>
                <button
                  onClick={handleTryHarder}
                  disabled={searchState.loading}
                  className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-yellow-100 font-bold rounded-lg transform hover:scale-105 transition-all"
                >
                  Try {searchState.nextComputeLimit > 1000000 ? 'even ' : ''}harder →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {!searchState.loading && !searchState.error && searchState.results.length === 0 && searchState.hasSearched && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-darb-600/80 border-2 border-darb-500 rounded-lg p-6 backdrop-blur shadow-xl text-center">
            <p className="text-muted-foreground text-lg mb-4">
              No results found. Try different letters or switch to advanced mode for more options.
            </p>
            
            {/* Try Harder button for no results when computation exceeded */}
            {searchState.computationExceeded && searchState.nextComputeLimit && (
              <div className="pt-4 border-t border-darb-500">
                <p className="text-yellow-200 font-medium text-lg mb-4">
                  Computation limit reached with no results.
                </p>
                <button
                  onClick={handleTryHarder}
                  disabled={searchState.loading}
                  className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-yellow-100 font-bold rounded-lg transform hover:scale-105 transition-all"
                >
                  Try {searchState.nextComputeLimit > 1000000 ? 'even ' : ''}harder →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}