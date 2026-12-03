import { z } from 'zod';

export const QuestionType = z.enum(['mcq', 'cloze', 'short_answer']);
export type QuestionType = z.infer<typeof QuestionType>;

/** Shape the LLM must return for each question */
export const GeneratedQuestion = z.object({
  type: QuestionType,
  prompt: z.string().min(10),
  /** MCQ only: exactly 4 options */
  options: z.array(z.string()).length(4).optional(),
  /** MCQ: correct option text. Cloze: the blank. Short answer: reference answer */
  answer: z.string().min(1),
  /** Cloze: alternate acceptable answers */
  acceptedAnswers: z.array(z.string()).optional(),
  explanation: z.string(),
  sourceSnippet: z.string(),
});
export type GeneratedQuestion = z.infer<typeof GeneratedQuestion>;

export const GeneratedQuiz = z.object({
  questions: z.array(GeneratedQuestion).min(1).max(20),
});
export type GeneratedQuiz = z.infer<typeof GeneratedQuiz>;

/** Question as stored and returned to clients */
export const QuestionDto = z.object({
  id: z.string().uuid(),
  pageId: z.string().uuid(),
  type: QuestionType,
  prompt: z.string(),
  options: z.array(z.string()).nullable(),
  answer: z.string(),
  acceptedAnswers: z.array(z.string()).nullable(),
  explanation: z.string().nullable(),
  sourceSnippet: z.string().nullable(),
  genVersion: z.number().int(),
  archived: z.boolean(),
  createdAt: z.string().datetime(),
});
export type QuestionDto = z.infer<typeof QuestionDto>;
