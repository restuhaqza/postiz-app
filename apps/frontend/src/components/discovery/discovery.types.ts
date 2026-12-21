import { z } from 'zod';

export const discoveryMediaSchema = z.object({
  type: z.enum(['image', 'video']),
  url: z.string().optional(),
  thumbnailUrl: z.string().optional(),
});

export const discoveryProfileSchema = z.object({
  id: z.string().optional(),
  username: z.string(),
  name: z.string().optional(),
  picture: z.string().optional(),
  followersCount: z.number().optional(),
  mediaCount: z.number().optional(),
});

export const discoveryPostSchema = z.object({
  id: z.string(),
  text: z.string(),
  url: z.string().optional(),
  publishedAt: z.string(),
  mediaType: z.enum(['image', 'video', 'carousel', 'text']),
  media: z.array(discoveryMediaSchema),
  username: z.string().optional(),
  likeCount: z.number().optional(),
  commentsCount: z.number().optional(),
});

export const discoveryResultSchema = z.object({
  provider: z.string(),
  profile: discoveryProfileSchema.optional(),
  posts: z.array(discoveryPostSchema),
  query: z.string().optional(),
  username: z.string().optional(),
});

export const discoveryActionResultSchema = z.object({
  success: z.boolean(),
  action: z.string(),
  targetId: z.string(),
  postId: z.string().optional(),
  url: z.string().optional(),
});

export type DiscoveryMedia = z.infer<typeof discoveryMediaSchema>;
export type DiscoveryProfile = z.infer<typeof discoveryProfileSchema>;
export type DiscoveryPost = z.infer<typeof discoveryPostSchema>;
export type DiscoveryResult = z.infer<typeof discoveryResultSchema>;
export type DiscoveryActionResult = z.infer<typeof discoveryActionResultSchema>;

export type DiscoveryChannel = {
  id: string;
  name: string;
  identifier: string;
  picture?: string;
  display?: string;
  disabled?: boolean;
  refreshNeeded?: boolean;
  previewSupported?: boolean;
  discoverSupported?: boolean;
};
