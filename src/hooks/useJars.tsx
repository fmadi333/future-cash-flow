import { useState, useEffect, useCallback } from 'react';
import { useJarFetch } from './jar/useJarFetch';
import { useJarCreation } from './jar/useJarCreation';
import { useJarSubscription } from './jar/useJarSubscription';

export interface Jar {
  id: string;
  name: string;
  balance?: number;
}

export const useJars = () => {
  const [jars, setJars] = useState<Jar[]>([]);
  const { fetchJars } = useJarFetch();
  
  const refreshJars = useCallback(async () => {
    const updatedJars = await fetchJars();
    setJars(updatedJars);
  }, [fetchJars]);

  const { createJar } = useJarCreation(refreshJars);

  // Set up real-time subscription for transactions
  useJarSubscription(refreshJars);

  // Initial fetch
  useEffect(() => {
    refreshJars();
  }, [refreshJars]);

  return {
    jars,
    createJar,
    fetchJars: refreshJars,
  };
};