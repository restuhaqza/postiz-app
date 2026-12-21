'use client';

import { FC } from 'react';
import ImageWithFallback from '@gitroom/react/helpers/image.with.fallback';
import {
  ExternalLinkIcon,
  formatPreviewDate,
  getMediaPreviewUrl,
  PlayIcon,
  PreviewImage,
} from '@gitroom/frontend/components/channel-preview/channel.preview.shared';
import type {
  ChannelPreviewIntegration,
  ChannelPreviewPost,
} from '@gitroom/frontend/components/channel-preview/channel.preview.types';

export const ChannelPreviewThreads: FC<{
  posts: ChannelPreviewPost[];
  integration: ChannelPreviewIntegration;
}> = ({ posts, integration }) => {
  return (
    <div className="overflow-hidden rounded-[12px] border border-newTableBorder bg-newTableHeader">
      {posts.map((post) => {
        const body = (
          <>
            <div className="flex items-center gap-[10px]">
              <ImageWithFallback
                fallbackSrc={`/icons/platforms/${integration.identifier}.png`}
                src={integration.picture || ''}
                className="h-[32px] w-[32px] shrink-0 rounded-full object-cover"
                alt={integration.name}
                width={32}
                height={32}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-[600]">
                  {post.username ? `@${post.username}` : integration.name}
                </div>
                <div className="text-[12px] text-textItemBlur">
                  {formatPreviewDate(post.publishedAt, true)}
                </div>
              </div>
              {post.url && (
                <ExternalLinkIcon className="h-[15px] w-[15px] shrink-0 text-textItemBlur" />
              )}
            </div>
            {!!post.text && (
              <p className="mt-[8px] whitespace-pre-wrap break-words text-[14px] leading-[20px] text-newTextColor">
                {post.text}
              </p>
            )}
            {!!post.media.length && (
              <div
                className={
                  post.media.length > 1
                    ? 'mt-[10px] grid grid-cols-2 gap-[4px] overflow-hidden rounded-[12px]'
                    : 'mt-[10px] overflow-hidden rounded-[12px]'
                }
              >
                {post.media.slice(0, 4).map((media, index) => {
                  const preview = getMediaPreviewUrl(media);
                  const isGrid = post.media.length > 1;
                  return (
                    <div
                      key={`${post.id}-${index}`}
                      className={
                        isGrid
                          ? 'relative aspect-square bg-black/20'
                          : 'relative h-[260px] w-full bg-black/20'
                      }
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
                })}
              </div>
            )}
          </>
        );

        return post.url ? (
          <a
            key={post.id}
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block border-b border-newTableBorder p-[14px] transition-colors last:border-b-0 hover:bg-boxHover focus-visible:bg-boxHover focus-visible:outline-none"
          >
            {body}
          </a>
        ) : (
          <div
            key={post.id}
            className="block border-b border-newTableBorder p-[14px] last:border-b-0"
          >
            {body}
          </div>
        );
      })}
    </div>
  );
};
