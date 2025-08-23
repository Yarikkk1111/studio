// src/hooks/use-hash.ts
'use client'

import { useState, useEffect } from 'react';

export const useHash = (): string | null => {
  const [hash, setHash] = useState<string | null>(null);

  useEffect(() => {
    const getHash = () => window.location.hash.substring(1);

    const handleHashChange = () => {
      setHash(getHash());
    };
    
    // Set initial hash
    setHash(getHash());

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return hash;
};
