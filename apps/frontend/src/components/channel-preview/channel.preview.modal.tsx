'use client';

import { FC, useCallback } from 'react';
import clsx from 'clsx';
import ImageWithFallback from '@gitroom/react/helpers/image.with.fallback';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { Button } from '@gitroom/react/form/button';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import useChannelPreview from '@gitroom/frontend/components/channel-preview/use.channel.preview';
import { ChannelPreviewInstagram } from '@gitroom/frontend/components/channel-preview/channel.preview.instagram';
import { ChannelPreviewThreads } from '@gitroom/frontend/components/channel-preview/channel.preview.threads';
import type { ChannelPreviewIntegration } from '@gitroom/frontend/components/channel-preview/channel.preview.types';

const RefreshIcon: FC<{ className?: string }> = ({ className }) => (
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
    <path d="M21 12a9 9 0 0 1-15.5 6.2" />
    <path d="M3 12a9 9 0 0 1 15.5-6.2" />
    <path d="M21 3v6h-6" />
    <path d="M3 21v-6h6" />
  </svg>
);

export const ChannelPreviewModal: FC<{
  integration: ChannelPreviewIntegration;
}> = ({ integration }) => {
  const t = useT();
  const { data, error, isLoading, isValidating, mutate } = useChannelPreview(
    integration.id
  );
  const currentIntegration = data?.integration || integration;
  const posts = data?.posts || [];
  const isThreads = currentIntegration.identifier === 'threads';
  const providerLabel = isThreads
    ? t('channel_preview_provider_threads', 'Threads')
    : t('channel_preview_provider_instagram', 'Instagram');

  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex items-center gap-[12px]">
        <ImageWithFallback
          fallbackSrc={`/icons/platforms/${currentIntegration.identifier}.png`}
          src={currentIntegration.picture || ''}
          className="h-[44px] w-[44px] shrink-0 rounded-full object-cover"
          alt={currentIntegration.name}
          width={44}
          height={44}
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[16px] font-[600]">
            {currentIntegration.name}
          </div>
          <div className="truncate text-[13px] text-textItemBlur">
            {currentIntegration.profile
              ? `@${currentIntegration.profile} · `
              : ''}
            {providerLabel}
          </div>
        </div>
        <button
          type="button"
          onClick={() => mutate()}
          disabled={isLoading || isValidating}
          className="flex h-[36px] shrink-0 items-center gap-[6px] rounded-[8px] border border-newTableBorder bg-newTableHeader px-[12px] text-[13px] font-[500] transition-colors hover:bg-boxHover disabled:opacity-50"
        >
          <RefreshIcon
            className={clsx(
              'h-[14px] w-[14px]',
              isValidating && 'animate-spin'
            )}
          />
          {t('channel_preview_refresh', 'Refresh')}
        </button>
      </div>

      <div className="max-h-[68vh] min-h-[280px] overflow-y-auto pe-[4px] mobile:max-h-[64vh]">
        {isLoading && !data ? (
          <div className="flex h-[280px] items-center justify-center">
            <LoadingComponent />
          </div>
        ) : error && !data ? (
          <div className="flex h-[280px] flex-col items-center justify-center gap-[12px] rounded-[12px] border border-newTableBorder bg-newTableHeader px-[24px] text-center">
            <div className="text-[14px] text-textItemBlur">
              {error instanceof Error
                ? error.message
                : t('channel_preview_error', 'Could not load recent posts.')}
            </div>
            <Button
              onClick={() => mutate()}
              className="rounded-[8px]"
              innerClassName="px-[16px]"
            >
              {t('channel_preview_try_again', 'Try again')}
            </Button>
          </div>
        ) : !posts.length ? (
          <div className="flex h-[280px] flex-col items-center justify-center gap-[8px] rounded-[12px] border border-newTableBorder bg-newTableHeader px-[24px] text-center">
            <div className="text-[15px] font-[500]">
              {t('channel_preview_empty_title', 'No posts yet')}
            </div>
            <div className="text-[13px] text-textItemBlur">
              {t(
                'channel_preview_empty_description',
                'Posts published from this account will appear here.'
              )}
            </div>
          </div>
        ) : isThreads ? (
          <ChannelPreviewThreads
            posts={posts}
            integration={currentIntegration}
          />
        ) : (
          <ChannelPreviewInstagram posts={posts} />
        )}
      </div>

      <div className="text-[12px] text-textItemBlur">
        {t(
          'channel_preview_hint',
          'Showing the latest posts directly from the platform. Click a post to open it.'
        )}
      </div>
    </div>
  );
};

export const useChannelPreviewModal = () => {
  const { openModal } = useModals();
  const t = useT();

  return useCallback(
    (integration: ChannelPreviewIntegration) => {
      openModal({
        title: t('channel_preview_title', 'Account preview'),
        withCloseButton: true,
        closeOnEscape: true,
        closeOnClickOutside: true,
        size: '920px',
        maxSize: '94vw',
        children: <ChannelPreviewModal integration={integration} />,
      });
    },
    [openModal, t]
  );
};
