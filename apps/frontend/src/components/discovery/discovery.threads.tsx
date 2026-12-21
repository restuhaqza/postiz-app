'use client';

import { FC } from 'react';
import clsx from 'clsx';
import ImageWithFallback from '@gitroom/react/helpers/image.with.fallback';
import {
  ExternalLinkIcon,
  formatPreviewDate,
  getMediaPreviewUrl,
  PlayIcon,
  PreviewImage,
} from '@gitroom/frontend/components/channel-preview/channel.preview.shared';
import type {
  DiscoveryChannel,
  DiscoveryPost,
} from '@gitroom/frontend/components/discovery/discovery.types';

type ThreadsAction = 'reply' | 'quote' | 'repost';

export const DiscoveryThreadsFeed: FC<{
  posts: DiscoveryPost[];
  integration: DiscoveryChannel;
  repostedPosts: Record<string, boolean>;
  actionsDisabled: boolean;
  pendingKey: string | null;
  onAction: (post: DiscoveryPost, action: ThreadsAction) => void;
}> = ({
  posts,
  integration,
  repostedPosts,
  actionsDisabled,
  pendingKey,
  onAction,
}) => {
  if (!posts.length) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center gap-[8px] rounded-[12px] border border-newTableBorder bg-newTableHeader p-[24px] text-center">
        <div className="text-[15px] font-[500]">No public posts found</div>
        <div className="text-[13px] text-textItemBlur">
          Try another keyword, remove the username filter, or wait for the
          permission to be approved.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[12px]">
      {posts.map((post) => {
        const author = post.username
          ? `@${post.username}`
          : integration.name;
        const reposted = !!repostedPosts[post.id];

        return (
          <article
            key={post.id}
            className="rounded-[12px] border border-newTableBorder bg-newTableHeader p-[14px]"
          >
            <div className="flex items-start gap-[10px]">
              <ImageWithFallback
                fallbackSrc={`/icons/platforms/${integration.identifier}.png`}
                src={integration.picture || ''}
                className="h-[36px] w-[36px] shrink-0 rounded-full object-cover"
                alt={integration.name}
                width={36}
                height={36}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-[8px]">
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-[600]">
                      {author}
                    </div>
                    <div className="text-[12px] text-textItemBlur">
                      {formatPreviewDate(post.publishedAt, true)}
                    </div>
                  </div>
                  {post.url && (
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open post on Threads"
                      className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[8px] text-textItemBlur transition-colors hover:bg-boxHover hover:text-newTextColor"
                    >
                      <ExternalLinkIcon className="h-[15px] w-[15px]" />
                    </a>
                  )}
                </div>

                {!!post.text && (
                  <p className="mt-[8px] whitespace-pre-wrap break-words text-[14px] leading-[20px] text-newTextColor">
                    {post.text}
                  </p>
                )}

                {!!post.media.length && (
                  <div
                    className={clsx(
                      'mt-[10px] overflow-hidden rounded-[12px]',
                      post.media.length > 1
                        ? 'grid grid-cols-2 gap-[4px]'
                        : ''
                    )}
                  >
                    {post.media.slice(0, 4).map((media, index) => {
                      const preview = getMediaPreviewUrl(media);
                      const isGrid = post.media.length > 1;
                      const mediaNode = (
                        <div
                          className={clsx(
                            'relative bg-black/20',
                            isGrid
                              ? 'aspect-square'
                              : 'h-[260px] w-full mobile:h-[200px]'
                          )}
                        >
                          <PreviewImage
                            src={preview}
                            alt=""
                            className="h-full w-full object-cover"
                            fallback={
                              <div className="flex h-full w-full items-center justify-center bg-newBgLineColor text-textItemBlur">
                                {media.type === 'video' ? (
                                  <PlayIcon className="h-[24px] w-[24px]" />
                                ) : null}
                              </div>
                            }
                          />
                          {media.type === 'video' && !!preview && (
                            <span className="absolute end-[8px] top-[8px] flex h-[24px] w-[24px] items-center justify-center rounded-full bg-black/60 text-white">
                              <PlayIcon className="h-[11px] w-[11px]" />
                            </span>
                          )}
                          {post.media.length > 4 && index === 3 && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[18px] font-[600] text-white">
                              +{post.media.length - 4}
                            </span>
                          )}
                        </div>
                      );
                      return post.url ? (
                        <a
                          key={`${post.id}-${index}`}
                          href={post.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          {mediaNode}
                        </a>
                      ) : (
                        <div key={`${post.id}-${index}`}>{mediaNode}</div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-[12px] flex flex-wrap items-center gap-[8px]">
                  <button
                    type="button"
                    onClick={() => onAction(post, 'reply')}
                    disabled={actionsDisabled}
                    className="flex h-[32px] items-center rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] text-[12px] font-[500] transition-colors hover:bg-boxHover disabled:opacity-50"
                  >
                    {pendingKey === `reply:${post.id}`
                      ? 'Posting...'
                      : 'Reply'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAction(post, 'quote')}
                    disabled={actionsDisabled}
                    className="flex h-[32px] items-center rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] text-[12px] font-[500] transition-colors hover:bg-boxHover disabled:opacity-50"
                  >
                    {pendingKey === `quote:${post.id}`
                      ? 'Posting...'
                      : 'Quote'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAction(post, 'repost')}
                    disabled={actionsDisabled || reposted}
                    className="flex h-[32px] items-center rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] text-[12px] font-[500] transition-colors hover:bg-boxHover disabled:opacity-50"
                  >
                    {reposted ? 'Reposted' : 'Repost'}
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
