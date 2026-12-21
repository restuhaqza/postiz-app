'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import ImageWithFallback from '@gitroom/react/helpers/image.with.fallback';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { Button } from '@gitroom/react/form/button';
import useDiscovery from '@gitroom/frontend/components/discovery/use.discovery';
import {
  discoveryActionResultSchema,
  type DiscoveryActionResult,
  type DiscoveryChannel,
  type DiscoveryPost,
} from '@gitroom/frontend/components/discovery/discovery.types';
import {
  extractDiscoveryError,
  getDiscoveryProviderLabel,
} from '@gitroom/frontend/components/discovery/discovery.utils';
import { DiscoveryInstagramResults } from '@gitroom/frontend/components/discovery/discovery.instagram';
import { DiscoveryThreadsFeed } from '@gitroom/frontend/components/discovery/discovery.threads';

type ThreadsAction = 'reply' | 'quote' | 'repost';

type ComposerState = {
  post: DiscoveryPost;
  action: ThreadsAction;
};

const secondaryButtonClass =
  'flex h-[36px] items-center justify-center rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] text-[13px] font-[500] transition-colors hover:bg-boxHover disabled:opacity-50';
const primaryButtonClass =
  'flex h-[36px] items-center justify-center rounded-[8px] bg-btnPrimary px-[14px] text-[13px] font-[500] text-white transition-opacity hover:opacity-90 disabled:opacity-50';
const inputClass =
  'h-[42px] min-w-[200px] flex-1 rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] text-[14px] text-textColor outline-none focus:border-btnPrimary mobile:w-full mobile:min-w-0';

export const DiscoveryPanel = () => {
  const fetch = useFetch();
  const router = useRouter();
  const t = useT();
  const toaster = useToaster();
  const { result, loading: searching, error: searchError, search, reset: resetSearch } =
    useDiscovery();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [instagramUsername, setInstagramUsername] = useState('');
  const [threadsQuery, setThreadsQuery] = useState('');
  const [threadsUsername, setThreadsUsername] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    message: string;
    url?: string;
  } | null>(null);
  const [composer, setComposer] = useState<ComposerState | null>(null);
  const [composerText, setComposerText] = useState('');
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [repostedPosts, setRepostedPosts] = useState<Record<string, boolean>>(
    {}
  );

  const loadChannels = useCallback(async () => {
    const response = await fetch('/integrations/list');
    const payload = await response.json();
    const integrations = Array.isArray(payload?.integrations)
      ? payload.integrations
      : [];

    return integrations.filter(
      (item: DiscoveryChannel) =>
        item.discoverSupported &&
        (item.identifier === 'instagram' || item.identifier === 'threads')
    ) as DiscoveryChannel[];
  }, [fetch]);

  const { data: channels = [], isLoading: channelsLoading } = useSWR<
    DiscoveryChannel[]
  >('discovery-channels', loadChannels, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    revalidateOnMount: true,
    refreshWhenHidden: false,
    refreshWhenOffline: false,
    fallbackData: [],
  });

  useEffect(() => {
    if (!channels.length) {
      if (selectedId !== null) {
        setSelectedId(null);
      }
      return;
    }
    if (!selectedId || !channels.some((channel) => channel.id === selectedId)) {
      setSelectedId(channels[0].id);
    }
  }, [channels, selectedId]);

  useEffect(() => {
    resetSearch();
    setActionError(null);
    setNotice(null);
    setComposer(null);
    setComposerText('');
    setLikedPosts({});
    setRepostedPosts({});
    setInstagramUsername('');
    setThreadsQuery('');
    setThreadsUsername('');
  }, [selectedId, resetSearch]);

  const selectedChannel = useMemo(
    () => channels.find((channel) => channel.id === selectedId) || null,
    [channels, selectedId]
  );

  const isInstagram = selectedChannel?.identifier === 'instagram';
  const providerLabel = selectedChannel
    ? getDiscoveryProviderLabel(selectedChannel.identifier)
    : '';
  const displayError = actionError || searchError;

  const runAction = async (
    post: DiscoveryPost,
    action: 'like' | 'unlike' | ThreadsAction,
    text?: string
  ): Promise<DiscoveryActionResult | null> => {
    if (!selectedChannel) {
      return null;
    }

    setPendingAction(`${action}:${post.id}`);
    setActionError(null);
    setNotice(null);

    try {
      const response = await fetch(
        `/integrations/${encodeURIComponent(
          selectedChannel.id
        )}/discover/action`,
        {
          method: 'POST',
          body: JSON.stringify({
            action,
            targetId: post.id,
            ...(text !== undefined ? { text } : {}),
          }),
        }
      );
      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          extractDiscoveryError(payload, `Could not ${action} this post`)
        );
      }

      const parsed = discoveryActionResultSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error('Unexpected response while completing the action');
      }

      return parsed.data;
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : `Could not ${action} this post`
      );
      return null;
    } finally {
      setPendingAction(null);
    }
  };

  const handleSubmitSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedChannel) {
      return;
    }

    resetSearch();
    setActionError(null);
    setNotice(null);
    setComposer(null);
    setComposerText('');
    setLikedPosts({});
    setRepostedPosts({});

    if (isInstagram) {
      const username = instagramUsername.trim().replace(/^@+/, '');
      if (!username) {
        setActionError(
          t('discovery_enter_instagram', 'Enter an Instagram username')
        );
        return;
      }
      await search(selectedChannel.id, { username, limit: 12 });
      return;
    }

    const query = threadsQuery.trim();
    if (!query) {
      setActionError(
        t('discovery_enter_threads', 'Enter a keyword to search Threads')
      );
      return;
    }
    const username = threadsUsername.trim().replace(/^@+/, '');
    await search(selectedChannel.id, {
      query,
      ...(username ? { username } : {}),
      limit: 12,
    });
  };

  const handleToggleLike = async (post: DiscoveryPost) => {
    const currentLiked = !!likedPosts[post.id];
    const action = currentLiked ? 'unlike' : 'like';
    const result = await runAction(post, action);

    if (result?.success) {
      setLikedPosts((previous) => ({
        ...previous,
        [post.id]: !currentLiked,
      }));
      const message = currentLiked
        ? t('discovery_unliked', 'Like removed')
        : t('discovery_liked', 'Post liked');
      setNotice({ message });
      toaster.show(message, 'success');
    }
  };

  const startThreadsAction = (post: DiscoveryPost, action: ThreadsAction) => {
    setActionError(null);
    setNotice(null);
    setComposer({ post, action });
    setComposerText('');
  };

  const submitComposer = async () => {
    if (!composer) {
      return;
    }

    if (composer.action !== 'repost') {
      const text = composerText.trim();
      if (!text) {
        setActionError(
          composer.action === 'reply'
            ? t('discovery_write_reply', 'Write a reply before posting')
            : t('discovery_write_quote', 'Write a quote before posting')
        );
        return;
      }
      if (text.length > 500) {
        setActionError(
          t(
            'discovery_threads_too_long',
            'Threads posts are limited to 500 characters'
          )
        );
        return;
      }
    }

    const result = await runAction(
      composer.post,
      composer.action,
      composer.action === 'repost' ? undefined : composerText.trim()
    );
    if (!result?.success) {
      return;
    }

    if (composer.action === 'repost') {
      setRepostedPosts((previous) => ({
        ...previous,
        [composer.post.id]: true,
      }));
      const message = t('discovery_reposted', 'Post reposted');
      setNotice({ message });
      toaster.show(message, 'success');
    } else {
      const message =
        composer.action === 'reply'
          ? t('discovery_replied', 'Reply posted')
          : t('discovery_quoted', 'Quote posted');
      setNotice({ message, url: result.url });
      toaster.show(message, 'success');
    }

    setComposer(null);
    setComposerText('');
  };

  if (channelsLoading) {
    return (
      <div className="bg-newBgColorInner p-[20px] flex flex-1 flex-col gap-[15px] items-center justify-center">
        <LoadingComponent />
      </div>
    );
  }

  if (!channels.length) {
    return (
      <div className="bg-newBgColorInner p-[20px] flex flex-col gap-[15px] flex-1 justify-center items-center text-center">
        <div className="text-[36px] mobile:text-[28px]">
          {t('discovery_empty_title', 'No Instagram or Threads channels yet')}
        </div>
        <div className="max-w-[560px] text-[16px] text-textItemBlur">
          {t(
            'discovery_empty_description',
            'Connect an Instagram Business/Creator channel or a Threads channel to discover public posts and interact with them from Postiz.'
          )}
        </div>
        <Button onClick={() => router.push('/launches')}>
          {t('discovery_go_to_channels', 'Go to channels')}
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-newBgColorInner p-[20px] mobile:p-[12px] flex flex-col gap-[15px] transition-all w-[260px] shrink-0 mobile:w-full">
        <div className="flex items-center">
          <h2 className="flex-1 text-[20px] font-[500]">
            {t('channels', 'Channels')}
          </h2>
        </div>
        <div className="flex gap-[8px] flex-col mobile:flex-row mobile:overflow-x-auto mobile:pb-[4px]">
          {channels.map((channel) => (
            <button
              type="button"
              key={channel.id}
              onClick={() => setSelectedId(channel.id)}
              aria-pressed={channel.id === selectedId}
              className={clsx(
                'flex w-full items-center gap-[10px] rounded-[8px] p-[8px] text-start transition-colors mobile:w-auto mobile:shrink-0',
                channel.id === selectedId
                  ? 'bg-boxFocused text-textItemFocused'
                  : 'text-textItemBlur hover:bg-boxHover'
              )}
            >
              <ImageWithFallback
                fallbackSrc={`/icons/platforms/${channel.identifier}.png`}
                src={channel.picture || ''}
                className={clsx(
                  'h-[36px] w-[36px] shrink-0 rounded-[8px] object-cover',
                  channel.disabled && 'opacity-50'
                )}
                alt={channel.name}
                width={36}
                height={36}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-[500]">
                  {channel.name}
                </div>
                <div className="truncate text-[12px] text-textItemBlur">
                  {getDiscoveryProviderLabel(channel.identifier)}
                  {channel.display ? ` · @${channel.display}` : ''}
                </div>
                {channel.refreshNeeded && (
                  <div className="text-[11px] text-amber-500">
                    {t('discovery_reconnect_needed', 'Reconnect needed')}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-newBgColorInner flex-1 min-w-0 flex-col flex p-[20px] mobile:p-[12px] gap-[16px]">
        {selectedChannel && (
          <>
            <div className="flex items-start justify-between gap-[12px] flex-wrap">
              <div className="flex items-center gap-[12px] min-w-0">
                <ImageWithFallback
                  fallbackSrc={`/icons/platforms/${selectedChannel.identifier}.png`}
                  src={selectedChannel.picture || ''}
                  className="h-[44px] w-[44px] shrink-0 rounded-full object-cover"
                  alt={selectedChannel.name}
                  width={44}
                  height={44}
                />
                <div className="min-w-0">
                  <div className="truncate text-[18px] font-[600]">
                    {selectedChannel.name}
                  </div>
                  <div className="truncate text-[13px] text-textItemBlur">
                    {selectedChannel.display
                      ? `@${selectedChannel.display} · `
                      : ''}
                    {providerLabel}
                  </div>
                </div>
              </div>
              <div className="rounded-full border border-newTableBorder bg-newTableHeader px-[12px] py-[5px] text-[12px] text-textItemBlur">
                {t('discovery_public_only', 'Public posts only')}
              </div>
            </div>

            <form
              onSubmit={handleSubmitSearch}
              className="flex flex-col gap-[8px] rounded-[12px] border border-newTableBorder bg-newTableHeader p-[14px]"
            >
              <div className="flex flex-wrap items-end gap-[10px]">
                {isInstagram ? (
                  <label className="flex min-w-[220px] flex-1 flex-col gap-[4px]">
                    <span className="text-[13px] text-textItemBlur">
                      {t('discovery_instagram_username', 'Instagram username')}
                    </span>
                    <input
                      aria-label={t(
                        'discovery_instagram_username',
                        'Instagram username'
                      )}
                      value={instagramUsername}
                      onChange={(event) =>
                        setInstagramUsername(event.target.value)
                      }
                      placeholder={
                        selectedChannel.display
                          ? `@${selectedChannel.display}`
                          : 'username'
                      }
                      autoComplete="off"
                      className={inputClass}
                    />
                  </label>
                ) : (
                  <>
                    <label className="flex min-w-[220px] flex-1 flex-col gap-[4px]">
                      <span className="text-[13px] text-textItemBlur">
                        {t('discovery_threads_keyword', 'Keyword or #topic')}
                      </span>
                      <input
                        aria-label={t(
                          'discovery_threads_keyword',
                          'Keyword or #topic'
                        )}
                        value={threadsQuery}
                        onChange={(event) =>
                          setThreadsQuery(event.target.value)
                        }
                        placeholder="e.g. design or #buildinpublic"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </label>
                    <label className="flex min-w-[180px] flex-col gap-[4px]">
                      <span className="text-[13px] text-textItemBlur">
                        {t(
                          'discovery_threads_username',
                          'Author username (optional)'
                        )}
                      </span>
                      <input
                        aria-label={t(
                          'discovery_threads_username',
                          'Author username (optional)'
                        )}
                        value={threadsUsername}
                        onChange={(event) =>
                          setThreadsUsername(event.target.value)
                        }
                        placeholder="username"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </label>
                  </>
                )}
                <button
                  type="submit"
                  disabled={searching}
                  className={primaryButtonClass}
                >
                  {searching
                    ? t('discovery_searching', 'Searching...')
                    : t('discovery_search', 'Search')}
                </button>
              </div>
              <div className="text-[12px] text-textItemBlur">
                {isInstagram
                  ? t(
                      'discovery_instagram_hint',
                      'Business Discovery returns public posts for Instagram Business/Creator accounts. Personal and private accounts are not available.'
                    )
                  : t(
                      'discovery_threads_hint',
                      'Threads keyword search returns public posts. The author filter only narrows the keyword results; it does not load a full profile timeline.'
                    )}
              </div>
            </form>

            {!!displayError && (
              <div
                role="alert"
                className="flex flex-col gap-[4px] rounded-[12px] border border-[#f04438]/30 bg-[#f04438]/10 p-[12px] text-[13px] text-[#f04438]"
              >
                <div>{displayError}</div>
                <div className="text-[12px] opacity-80">
                  {t(
                    'discovery_permission_hint',
                    'If this mentions missing permissions, reconnect the channel after the app scopes are approved.'
                  )}
                </div>
              </div>
            )}

            {!!notice && (
              <div className="flex flex-wrap items-center justify-between gap-[8px] rounded-[12px] border border-[#12b76a]/30 bg-[#12b76a]/10 p-[12px] text-[13px] text-[#12b76a]">
                <span>{notice.message}</span>
                {notice.url && (
                  <a
                    href={notice.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-[500] underline"
                  >
                    {t('discovery_open_post', 'Open post')}
                  </a>
                )}
              </div>
            )}

            {composer && (
              <div className="flex flex-col gap-[10px] rounded-[12px] border border-newTableBorder bg-newTableHeader p-[14px]">
                <div className="flex items-start justify-between gap-[8px]">
                  <div>
                    <div className="text-[14px] font-[600]">
                      {composer.action === 'reply'
                        ? t('discovery_reply_to_post', 'Reply to post')
                        : composer.action === 'quote'
                        ? t('discovery_quote_post', 'Quote post')
                        : t('discovery_repost_post', 'Repost post')}
                    </div>
                    <div className="text-[12px] text-textItemBlur">
                      {composer.post.username
                        ? `@${composer.post.username}`
                        : selectedChannel.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setComposer(null);
                      setComposerText('');
                    }}
                    disabled={!!pendingAction}
                    className="text-[13px] text-textItemBlur transition-colors hover:text-newTextColor disabled:opacity-50"
                  >
                    {t('cancel', 'Cancel')}
                  </button>
                </div>

                <div className="rounded-[8px] border border-newTableBorder bg-newBgColorInner p-[10px]">
                  <div className="line-clamp-3 whitespace-pre-wrap break-words text-[13px] text-textItemBlur">
                    {composer.post.text ||
                      t('discovery_media_post', 'Media post')}
                  </div>
                </div>

                {composer.action !== 'repost' ? (
                  <>
                    <textarea
                      aria-label={
                        composer.action === 'reply'
                          ? t('discovery_reply_text', 'Reply text')
                          : t('discovery_quote_text', 'Quote text')
                      }
                      value={composerText}
                      onChange={(event) =>
                        setComposerText(event.target.value)
                      }
                      maxLength={500}
                      rows={4}
                      placeholder={
                        composer.action === 'reply'
                          ? t('discovery_reply_placeholder', 'Write a reply...')
                          : t(
                              'discovery_quote_placeholder',
                              'Add your thoughts...'
                            )
                      }
                      className="w-full resize-y rounded-[8px] border border-newTableBorder bg-newBgColorInner px-[12px] py-[10px] text-[14px] text-textColor outline-none focus:border-btnPrimary"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-[8px]">
                      <span className="text-[12px] text-textItemBlur">
                        {composerText.length}/500
                      </span>
                      <div className="flex gap-[8px]">
                        <button
                          type="button"
                          onClick={() => {
                            setComposer(null);
                            setComposerText('');
                          }}
                          disabled={!!pendingAction}
                          className={secondaryButtonClass}
                        >
                          {t('cancel', 'Cancel')}
                        </button>
                        <button
                          type="button"
                          onClick={submitComposer}
                          disabled={!!pendingAction || !composerText.trim()}
                          className={primaryButtonClass}
                        >
                          {pendingAction ===
                          `${composer.action}:${composer.post.id}`
                            ? t('discovery_posting', 'Posting...')
                            : composer.action === 'reply'
                            ? t('discovery_post_reply', 'Post reply')
                            : t('discovery_post_quote', 'Post quote')}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-[10px]">
                    <div className="text-[13px] text-textItemBlur">
                      {t(
                        'discovery_repost_confirm',
                        'Repost this post to your profile?'
                      )}
                    </div>
                    <div className="flex justify-end gap-[8px]">
                      <button
                        type="button"
                        onClick={() => {
                          setComposer(null);
                          setComposerText('');
                        }}
                        disabled={!!pendingAction}
                        className={secondaryButtonClass}
                      >
                        {t('cancel', 'Cancel')}
                      </button>
                      <button
                        type="button"
                        onClick={submitComposer}
                        disabled={!!pendingAction}
                        aria-label={t(
                          'discovery_confirm_repost',
                          'Confirm repost'
                        )}
                        className={primaryButtonClass}
                      >
                        {pendingAction ===
                        `repost:${composer.post.id}`
                          ? t('discovery_reposting', 'Reposting...')
                          : t('discovery_repost', 'Repost')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-w-0">
              {searching ? (
                <div className="flex min-h-[260px] items-center justify-center rounded-[12px] border border-newTableBorder bg-newTableHeader">
                  <LoadingComponent />
                </div>
              ) : result ? (
                isInstagram ? (
                  <DiscoveryInstagramResults
                    profile={result.profile}
                    posts={result.posts}
                    likedPosts={likedPosts}
                    actionsDisabled={!!pendingAction}
                    pendingKey={pendingAction}
                    onToggleLike={handleToggleLike}
                  />
                ) : (
                  <div className="flex flex-col gap-[12px]">
                    <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[2px] text-[13px] text-textItemBlur">
                      <span>
                        {t(
                          'discovery_threads_results',
                          'Recent public posts for'
                        )}{' '}
                        &quot;{result.query}&quot;
                      </span>
                      {result.username && (
                        <span>
                          ·{' '}
                          {t(
                            'discovery_threads_filtered_to',
                            'filtered to'
                          )}{' '}
                          @{result.username}
                        </span>
                      )}
                    </div>
                    <DiscoveryThreadsFeed
                      posts={result.posts}
                      integration={selectedChannel}
                      repostedPosts={repostedPosts}
                      actionsDisabled={!!pendingAction}
                      pendingKey={pendingAction}
                      onAction={startThreadsAction}
                    />
                  </div>
                )
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center gap-[8px] rounded-[12px] border border-newTableBorder bg-newTableHeader p-[24px] text-center">
                  <div className="text-[16px] font-[500]">
                    {isInstagram
                      ? t(
                          'discovery_instagram_empty_title',
                          'Look up a public Instagram account'
                        )
                      : t(
                          'discovery_threads_empty_title',
                          'Search public Threads posts'
                        )}
                  </div>
                  <div className="max-w-[520px] text-[13px] text-textItemBlur">
                    {isInstagram
                      ? t(
                          'discovery_instagram_empty_description',
                          'Enter a Business or Creator username to view their public media. Posts you find can be liked or unliked from here.'
                        )
                      : t(
                          'discovery_threads_empty_description',
                          'Enter a keyword or #topic to find recent public posts. You can reply, quote, or repost public search results from here.'
                        )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};
