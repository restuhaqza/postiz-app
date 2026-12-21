'use client';

import { FC } from 'react';
import clsx from 'clsx';
import {
  CarouselIcon,
  ExternalLinkIcon,
  formatPreviewDate,
  getPostCover,
  PlayIcon,
  PreviewImage,
} from '@gitroom/frontend/components/channel-preview/channel.preview.shared';
import type {
  DiscoveryPost,
  DiscoveryProfile,
} from '@gitroom/frontend/components/discovery/discovery.types';
import {
  formatDiscoveryCount,
  instagramProfileUrl,
} from '@gitroom/frontend/components/discovery/discovery.utils';

const HeartIcon: FC<{ className?: string; filled?: boolean }> = ({
  className,
  filled,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export const DiscoveryInstagramResults: FC<{
  profile?: DiscoveryProfile;
  posts: DiscoveryPost[];
  likedPosts: Record<string, boolean>;
  actionsDisabled: boolean;
  pendingKey: string | null;
  onToggleLike: (post: DiscoveryPost) => void;
}> = ({
  profile,
  posts,
  likedPosts,
  actionsDisabled,
  pendingKey,
  onToggleLike,
}) => {
  return (
    <div className="flex flex-col gap-[16px]">
      {profile && (
        <div className="flex items-center gap-[12px] rounded-[12px] border border-newTableBorder bg-newTableHeader p-[14px] mobile:flex-col mobile:items-start">
          <PreviewImage
            src={profile.picture}
            alt={profile.username}
            className="h-[48px] w-[48px] shrink-0 rounded-full object-cover"
            fallback={
              <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-newBgLineColor text-[18px] font-[600]">
                {profile.username.slice(0, 1).toUpperCase()}
              </span>
            }
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-[600]">
              {profile.name || `@${profile.username}`}
            </div>
            <div className="truncate text-[13px] text-textItemBlur">
              @{profile.username}
            </div>
            <div className="mt-[4px] flex flex-wrap items-center gap-x-[12px] gap-y-[2px] text-[12px] text-textItemBlur">
              {typeof profile.followersCount === 'number' && (
                <span>{formatDiscoveryCount(profile.followersCount)} followers</span>
              )}
              {typeof profile.mediaCount === 'number' && (
                <span>{formatDiscoveryCount(profile.mediaCount)} posts</span>
              )}
              <span>Public Business/Creator data</span>
            </div>
          </div>
          <a
            href={instagramProfileUrl(profile.username)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[34px] shrink-0 items-center gap-[6px] rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] text-[13px] font-[500] transition-colors hover:bg-boxHover"
          >
            Open profile
            <ExternalLinkIcon className="h-[14px] w-[14px]" />
          </a>
        </div>
      )}

      {!posts.length ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-[8px] rounded-[12px] border border-newTableBorder bg-newTableHeader p-[24px] text-center">
          <div className="text-[15px] font-[500]">No public posts found</div>
          <div className="text-[13px] text-textItemBlur">
            This account may be private, personal, or have no public media.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => {
            const cover = getPostCover(post);
            const liked = !!likedPosts[post.id];
            const isLikePending =
              pendingKey === `like:${post.id}` ||
              pendingKey === `unlike:${post.id}`;
            const hasStats =
              typeof post.likeCount === 'number' ||
              typeof post.commentsCount === 'number';

            return (
              <article
                key={post.id}
                className="flex flex-col overflow-hidden rounded-[12px] border border-newTableBorder bg-newTableHeader"
              >
                <div className="relative aspect-square overflow-hidden bg-newBgLineColor">
                  <PreviewImage
                    src={cover}
                    alt=""
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full w-full items-center justify-center p-[14px] text-center text-[13px] leading-[18px] text-textItemBlur">
                        {post.text ? (
                          <span className="line-clamp-5">{post.text}</span>
                        ) : (
                          'Media preview unavailable'
                        )}
                      </div>
                    }
                  />
                  {(post.mediaType === 'video' ||
                    post.mediaType === 'carousel') && (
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
                </div>
                <div className="flex flex-1 flex-col gap-[8px] p-[12px]">
                  {!!post.text && (
                    <div className="line-clamp-3 whitespace-pre-wrap break-words text-[13px] leading-[18px] text-newTextColor">
                      {post.text}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[2px] text-[12px] text-textItemBlur">
                    <span>{formatPreviewDate(post.publishedAt)}</span>
                    {typeof post.likeCount === 'number' && (
                      <span>{formatDiscoveryCount(post.likeCount)} likes</span>
                    )}
                    {typeof post.commentsCount === 'number' && (
                      <span>
                        {formatDiscoveryCount(post.commentsCount)} comments
                      </span>
                    )}
                  </div>
                  {!hasStats && (
                    <span className="text-[11px] text-textItemBlur">
                      Like status is not exposed by the API.
                    </span>
                  )}
                  <div className="mt-auto flex items-center gap-[8px] pt-[2px]">
                    <button
                      type="button"
                      onClick={() => onToggleLike(post)}
                      disabled={actionsDisabled}
                      aria-pressed={liked}
                      aria-label={
                        liked
                          ? `Unlike post by @${post.username || profile?.username || ''}`
                          : `Like post by @${post.username || profile?.username || ''}`
                      }
                      className={clsx(
                        'flex h-[32px] items-center gap-[6px] rounded-[8px] border px-[10px] text-[12px] font-[500] transition-colors disabled:opacity-50',
                        liked
                          ? 'border-[#ff3040]/50 bg-[#ff3040]/10 text-[#ff3040]'
                          : 'border-newTableBorder bg-newBgColorInner hover:bg-boxHover'
                      )}
                    >
                      <HeartIcon className="h-[14px] w-[14px]" filled={liked} />
                      {isLikePending ? 'Working...' : liked ? 'Liked' : 'Like'}
                    </button>
                    {post.url && (
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-[32px] items-center gap-[6px] rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[10px] text-[12px] font-[500] transition-colors hover:bg-boxHover"
                      >
                        Open post
                        <ExternalLinkIcon className="h-[13px] w-[13px]" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
