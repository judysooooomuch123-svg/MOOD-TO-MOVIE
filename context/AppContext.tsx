'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import type { Movie } from '@/lib/movies-data';

export interface ListItem {
  movie: Movie;
  status: 'want-to-watch' | 'watched';
  source: 'color' | 'object';
  sourceParam: string;
  addedAt: number;
}

interface AppContextType {
  myList: ListItem[];
  addToWantToWatch: (
    movie: Movie,
    source: 'color' | 'object',
    sourceParam: string,
  ) => void;
  addToWatched: (
    movie: Movie,
    source: 'color' | 'object',
    sourceParam: string,
  ) => void;
  markAsWatched: (movieId: string) => void;
  removeFromList: (movieId: string) => void;
  getListItem: (movieId: string) => ListItem | undefined;
  isDark: boolean;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const STORAGE_KEY = 'mood-to-movie-list';

export function AppProvider({ children }: { children: ReactNode }) {
  const [myList, setMyList] = useState<ListItem[]>([]);
  const [isDark, setIsDark] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setMyList(JSON.parse(stored));
      setIsDark(localStorage.getItem('mood-theme') !== 'light');
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(myList));
  }, [myList, hydrated]);

  const addToWantToWatch = (
    movie: Movie,
    source: 'color' | 'object',
    sourceParam: string,
  ) => {
    setMyList((prev) => {
      const exists = prev.find((item) => item.movie.id === movie.id);
      if (exists) {
        return prev.map((item) =>
          item.movie.id === movie.id
            ? { ...item, status: 'want-to-watch' as const, source, sourceParam }
            : item,
        );
      }
      return [
        ...prev,
        { movie, status: 'want-to-watch', source, sourceParam, addedAt: Date.now() },
      ];
    });
  };

  const addToWatched = (
    movie: Movie,
    source: 'color' | 'object',
    sourceParam: string,
  ) => {
    setMyList((prev) => {
      const filtered = prev.filter((item) => item.movie.id !== movie.id);
      return [
        ...filtered,
        { movie, status: 'watched', source, sourceParam, addedAt: Date.now() },
      ];
    });
  };

  const markAsWatched = (movieId: string) => {
    setMyList((prev) =>
      prev.map((item) =>
        item.movie.id === movieId
          ? { ...item, status: 'watched' as const }
          : item,
      ),
    );
  };

  const removeFromList = (movieId: string) => {
    setMyList((prev) => prev.filter((item) => item.movie.id !== movieId));
  };

  const getListItem = (movieId: string) =>
    myList.find((item) => item.movie.id === movieId);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem('mood-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        myList,
        addToWantToWatch,
        addToWatched,
        markAsWatched,
        removeFromList,
        getListItem,
        isDark,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
