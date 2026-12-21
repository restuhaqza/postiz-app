import { z } from 'zod';

export const channelPreviewMediaSchema = z.object({
  type: z.enum(['image', 'video']),
  url: z.string().optional(),
  thumbnailUrl: z.string().optional(),
});

export const channelPreviewPostSchema = z.object({
  id: z.string(),
  text: z.string(),
  url: z.string().optional(),
  publishedAt: z.string(),
  mediaType: z.enum(['image', 'video', 'carousel', 'text']),
  media: z.array(channelPreviewMediaSchema),
  username: z.string().optional(),
});

export const channelPreviewIntegrationSchema = z.object({
  id: z.string(),
  name: z.string(),
  picture: z.string().optional(),
  identifier: z.string(),
  profile: z.string().optional(),
});

export const channelPreviewResponseSchema = z.object({
  integration: channelPreviewIntegrationSchema,
  posts: z.array(channelPreviewPostSchema),
});

export type ChannelPreviewMedia = z.infer<typeof channelPreviewMediaSchema>;
export type ChannelPreviewPost = z.infer<typeof channelPreviewPostSchema>;
export type ChannelPreviewIntegration = z.infer<
  typeof channelPreviewIntegrationSchema
>;
export type ChannelPreviewResponse = z.infer<
  typeof channelPreviewResponseSchema
>;
