'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchPortfolio } from '../_lib/api';
import { Project } from '../_types/project';

// Shared across pages so client-side navigation doesn't refetch the same document.
let cached: Project | null = null;
let inflight: Promise<Project> | null = null;

function load(force = false): Promise<Project> {
  if (force) {
    cached = null;
    inflight = null;
  }
  if (cached) return Promise.resolve(cached);
  if (!inflight) {
    inflight = fetchPortfolio()
      .then((data) => (cached = data))
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Lets the editor update the cache after a save so public pages show fresh content. */
export function setPortfolioCache(data: Project) {
  cached = data;
}

export function usePortfolio() {
  const [data, setData] = useState<Project | null>(cached);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cached);

  const fetchInto = useCallback((force: boolean) => {
    return load(force)
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e: Error) => setError(e.message || 'Something went wrong.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!cached) void fetchInto(false);
  }, [fetchInto]);

  const retry = () => {
    setLoading(true);
    setError(null);
    void fetchInto(true);
  };

  return { data, loading, error, retry };
}
