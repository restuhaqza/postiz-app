'use client';

import { useCallback, useRef, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import {
  discoveryResultSchema,
  type DiscoveryResult,
} from '@gitroom/frontend/components/discovery/discovery.types';
import { extractDiscoveryError } from '@gitroom/frontend/components/discovery/discovery.utils';

export type DiscoverySearchParams = {
  query?: string;
  username?: string;
  limit?: number;
};

const useDiscovery = () => {
  const fetch = useFetch();
  const requestId = useRef(0);
  const [result, setResult] = useState<DiscoveryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(
    async (integrationId: string, params: DiscoverySearchParams) => {
      const currentRequest = ++requestId.current;
      const query = new URLSearchParams();
      query.set('limit', String(params.limit || 12));
      if (params.query) {
        query.set('query', params.query);
      }
      if (params.username) {
        query.set('username', params.username);
      }

      setLoading(true);
      setError(null);
      setResult(null);

      try {
        const response = await fetch(
          `/integrations/${encodeURIComponent(
            integrationId
          )}/discover?${query.toString()}`
        );
        const payload: unknown = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            extractDiscoveryError(payload, 'Could not search public posts')
          );
        }

        const parsed = discoveryResultSchema.safeParse(payload);
        if (!parsed.success) {
          throw new Error('Unexpected response while searching public posts');
        }

        if (currentRequest === requestId.current) {
          setResult(parsed.data);
        }
      } catch (err) {
        if (currentRequest === requestId.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not search public posts'
          );
        }
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    },
    [fetch]
  );

  const reset = useCallback(() => {
    requestId.current++;
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  return { result, loading, error, search, reset };
};

export default useDiscovery;
