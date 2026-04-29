import { createContext, useState, useContext } from 'react';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [searchGlobalQuery, setSearchGlobalQuery] = useState('');

  return (
    <SearchContext.Provider value={{ searchGlobalQuery, setSearchGlobalQuery }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => useContext(SearchContext);
