import { z } from 'zod';

/** All API error responses share this shape */
export const ApiError = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});
export type ApiError = z.infer<typeof ApiError>;

export function apiError(code: string, message: string): ApiError {
  return { error: { code, message } };
}
