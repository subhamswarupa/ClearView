import { useState, useEffect, useCallback, useRef } from 'react';

interface UseLiveOptions<T> {
  fetcher: (signal: AbortSignal) => Promise<T>;
  intervalMs: number;
  key?: string;
}

interface UseLiveResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  stale: boolean;
  lastUpdated: string | null;
  refresh: () => void;
}

export function useLive<T>({ fetcher, intervalMs, key }: UseLiveOptions<T>): UseLiveResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const lastGood = useRef<T | null>(null);

  const doFetch = useCallback(async (signal?: AbortSignal) => {
    try {
      if (!lastGood.current) setLoading(true);
      const result = await fetcher(signal || new AbortController().signal);
      if (signal?.aborted) return;
      lastGood.current = result;
      setData(result);
      setError(null);
      setStale(false);
      setLastUpdated(new Date().toISOString());
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setError(err?.message || 'Fetch failed');
      if (lastGood.current) {
        setData(lastGood.current);
        setStale(true);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    const ac = new AbortController();
    doFetch(ac.signal);
    const iv = setInterval(() => doFetch(ac.signal), intervalMs);
    const onFocus = () => doFetch(ac.signal);
    window.addEventListener('focus', onFocus);
    return () => { ac.abort(); clearInterval(iv); window.removeEventListener('focus', onFocus); };
  }, [doFetch, intervalMs, key]);

  const refresh = useCallback(() => { doFetch(); }, [doFetch]);

  return { data, loading, error, stale, lastUpdated, refresh };
}
