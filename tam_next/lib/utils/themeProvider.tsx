"use client";
import React, { useEffect, useState } from "react";
import { useAppearanceStore } from "../store/appearance";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setStoredThemeVariables } from "./utility";

// Create a singleton QueryClient instance with optimized configuration
const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Enable request cancellation on unmount/navigation
      networkMode: 'online',
    },
    mutations: {
      retry: 1,
      networkMode: 'online',
    },
  },
});

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => createQueryClient());
  const { accentColor } = useAppearanceStore();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setStoredThemeVariables();
      document.documentElement.style.setProperty("--torus-accent-color", accentColor);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <>
      {children}
      </>
    </QueryClientProvider>
  );
};

export default ThemeProvider;
