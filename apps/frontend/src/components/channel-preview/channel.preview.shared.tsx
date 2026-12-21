'use client';

import { FC, ReactNode, useState } from 'react';
import dayjs from 'dayjs';
import type {
  ChannelPreviewMedia,
  ChannelPreviewPost,
} from '@gitroom/frontend/components/channel-preview/channel.preview.types';

export const getMediaPreviewUrl = (media?: ChannelPreviewMedia) => {
  if (!media) {
    return undefined;
  }

  if (media.thumbnailUrl) {
    return media.thumbnailUrl;
  }

  return media.type === 'image' ? media.url : undefined;
};

export const getPostCover = (post: ChannelPreviewPost) => {
  if (post.mediaType === 'text' || !post.media.length) {
    return undefined;
  }

  return getMediaPreviewUrl(post.media[0]);
};

export const formatPreviewDate = (value: string, withTime = false) => {
  const parsed = dayjs(value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  if (!parsed.isValid()) {
    return value;
  }

  return parsed.format(withTime ? 'MMM D, YYYY · h:mm A' : 'MMM D, YYYY');
};

export const PreviewImage: FC<{
  src?: string;
  alt?: string;
  className?: string;
  fallback?: ReactNode;
}> = ({ src, alt, className, fallback }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <>{fallback ?? null}</>;
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const PlayIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z" />
  </svg>
);

export const CarouselIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="7" y="3" width="14" height="14" rx="2" />
    <path d="M3 7v12a2 2 0 0 0 2 2h12" />
  </svg>
);

export const ExternalLinkIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M14 3h7v7" />
    <path d="M10 14 21 3" />
    <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
  </svg>
);
