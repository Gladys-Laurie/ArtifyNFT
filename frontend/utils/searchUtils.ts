// Search functionality for NFTs
export interface SearchFilters {
  query?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
  sortBy?: 'price' | 'date' | 'popularity';
  sortOrder?: 'asc' | 'desc';
}

export const searchNFTs = async (filters: SearchFilters) => {
  const params = new URLSearchParams();
  
  if (filters.query) params.append('q', filters.query);
  if (filters.category) params.append('category', filters.category);
  if (filters.priceMin) params.append('priceMin', filters.priceMin.toString());
  if (filters.priceMax) params.append('priceMax', filters.priceMax.toString());
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  
  const response = await fetch(`/api/nfts/search?${params.toString()}`);
  return response.json();
};

export const getSearchSuggestions = async (query: string) => {
  if (query.length < 2) return [];
  
  const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
  const data = await response.json();
  return data.suggestions || [];
};
