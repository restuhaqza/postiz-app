'use client';

import { FC } from 'react';
import {
  CarouselIcon,
  formatPreviewDate,
  getPostCover,
  PlayIcon,
  PreviewImage,
} from '@gitroom/frontend/components/channel-preview/channel.preview.shared';
import type { ChannelPreviewPost } from '@gitroom/frontend/components/channel-preview/channel.preview.types';

export const ChannelPreviewInstagram: FC<{
  posts: ChannelPreviewPost[];
}> = ({ posts }) => {
  return (
    <div className="grid grid-cols-3 gap-[2px] overflow-hidden rounded-[12px] border border-newTableBorder bg-newTableBorder">
      {posts.map((post) => {
        const cover = getPostCover(post);
        const tile = (
          <>
            <div className="absolute inset-0 flex items-center justify-center bg-newBgLineColor">
              <PreviewImage
                src={cover}
                alt=""
                className="h-full w-full object-cover"
                fallback={
                  <span className="line-clamp-4 px-[16px] text-center text-[12px] leading-[17px] text-textItemBlur">
                    {post.text || 'View post'}
                  </span>
                }
              />
            </div>
            {(post.mediaType === 'video' || post.mediaType === 'carousel') && (
              <span className="absolute end-[8px] top-[8px] flex items-center gap-[4px] rounded-full bg-black/60 px-[7px] py-[4px] text-[10px] font-[600] text-white">
                {post.mediaType === 'video' ? (
                  <PlayIcon className="h-[10px] w-[10px]" />
                ) : (
                  <>
                    <CarouselIcon className="h-[10px] w-[10px]" />
                    {post.media.length}
                  </>
                )}
              </span>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-[8px] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {!!post.text && (
                <div className="line-clamp-3 text-[11px] leading-[15px] text-white">
                  {post.text}
                </div>
              )}
              <div className="mt-[4px] text-[10px] font-[500] text-white/75">
                {formatPreviewDate(post.publishedAt)}
              </div>
            </div>
          </>
        );

        return post.url ? (
          <a
            key={post.id}
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={post.text ? post.text.slice(0, 80) : 'Open post'}
            className="group relative aspect-square overflow-hidden bg-newBgLineColor focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#612bd3]"
          >
            {tile}
          </a>
        ) : (
          <div
            key={post.id}
            className="group relative aspect-square overflow-hidden bg-newBgLineColor"
          >
            {tile}
          </div>
        );
      })}
    </div>
  );
};
