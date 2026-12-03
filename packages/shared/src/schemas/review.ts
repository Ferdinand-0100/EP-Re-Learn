import { z } from 'zod';

/** FSRS rating values */
export const Rating = z.union([
  z.literal(1), // Again
  z.literal(2), // Hard
  z.literal(3), // Good
  z.literal(4), // Easy
]);
export type Rating = z.infer<typeof Rating>;

/** POST /api/reviews request body */
export const SubmitReviewBody = z.object({
  questionId: z.string().uuid(),
  rating: Rating,
  answerGiven: z.string().optional(),
  durationMs: z.number().int().nonnegative().optional(),
});
export type SubmitReviewBody = z.infer<typeof SubmitReviewBody>;

/** POST /api/grade request body */
export const GradeAnswerBody = z.object({
  questionId: z.string().uuid(),
  answer: z.string(),
});
export type GradeAnswerBody = z.infer<typeof GradeAnswerBody>;

export const GradeVerdict = z.enum(['correct', 'partial', 'incorrect']);
export type GradeVerdict = z.infer<typeof GradeVerdict>;

export const GradeAnswerResponse = z.object({
  verdict: GradeVerdict,
  feedback: z.string(),
  suggestedRating: Rating,
});
export type GradeAnswerResponse = z.infer<typeof GradeAnswerResponse>;
