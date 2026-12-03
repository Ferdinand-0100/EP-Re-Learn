import { z } from 'zod';

export const PageStatus = z.enum([
  'pending',
  'extracting',
  'generating',
  'ready',
  'failed',
]);
export type PageStatus = z.infer<typeof PageStatus>;

export const ContentSource = z.enum(['extension', 'server']);
export type ContentSource = z.infer<typeof ContentSource>;

/** POST /api/pages request body */
export const CreatePageBody = z.object({
  url: z.string().url(),
  title: z.string().optional(),
  text: z.string().optional(),
  excerpt: z.string().optional(),
  siteName: z.string().optional(),
  lang: z.string().optional(),
});
export type CreatePageBody = z.infer<typeof CreatePageBody>;

/** Minimal page shape returned to clients */
export const PageDto = z.object({
  id: z.string().uuid(),
  url: z.string(),
  canonicalUrl: z.string(),
  title: z.string().nullable(),
  siteName: z.string().nullable(),
  excerpt: z.string().nullable(),
  lang: z.string().nullable(),
  status: PageStatus,
  error: z.string().nullable(),
  createdAt: z.string().datetime(),
});
export type PageDto = z.infer<typeof PageDto>;
