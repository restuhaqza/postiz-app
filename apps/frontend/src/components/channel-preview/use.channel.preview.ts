'use client';

import { useCallback } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import {
  channelPreviewResponseSchema,
  type ChannelPreviewResponse,
} from '@gitroom/frontend/components/channel-preview/channel.preview.types';

const errorMessage = (payload: unknown, fallback: string) => {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = payload.message;
    if (typeof message === 'string') {
      return message;
    }
    if (Array.isArray(message) && typeof message[0] === 'string') {
      return message[0];
    }
  }

  return fallback;
};

const useChannelPreview = (integrationId: string) => {
  const fetch = useFetch();

  const load = useCallback(async () => {
    const response = await fetch(
      `/integrations/${integrationId}/preview?limit=12`
    );
    const payload: unknown = await response.json();

    if (!response.ok) {
      throw new Error(errorMessage(payload, 'Could not load recent posts'));
    }

    const parsed = channelPreviewResponseSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error('Unexpected response while loading recent posts');
    }

    return parsed.data;
  }, [integrationId, fetch]);

  return useSWR<ChannelPreviewResponse>(
    `channel-preview-${integrationId}`,
    load,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );
};

export default useChannelPreview;
