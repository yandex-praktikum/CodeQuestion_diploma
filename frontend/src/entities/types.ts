import { z } from 'zod';

export const authorSchema = z.object({
  id: z.number(),
  username: z.string(),
  reputation: z.number().optional().default(0),
  avatar: z.string().nullable().optional(),
});

export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  username: z.string(),
  first_name: z.string().optional().default(''),
  last_name: z.string().optional().default(''),
  avatar: z.string().nullable().optional(),
  reputation: z.number().optional().default(0),
  is_staff: z.boolean().optional().default(false),
});

export const tagSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

export const questionSchema = z.object({
  id: z.number(),
  title: z.string(),
  body: z.string(),
  author: authorSchema,
  tags: z.array(tagSchema).default([]),
  status: z.enum(['open', 'closed', 'hidden']),
  score: z.number(),
  answers_count: z.number().optional().default(0),
  is_answered: z.boolean().optional().default(false),
  created_at: z.string(),
  updated_at: z.string().optional(),
});

export const paginatedQuestionsSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(questionSchema),
});

export const similarSchema = z.object({
  id: z.number(),
  title: z.string(),
  similarity: z.number(),
});

export const answerSchema = z.object({
  id: z.number(),
  question: z.number().optional(),
  body: z.string(),
  author: authorSchema,
  is_accepted: z.boolean(),
  score: z.number(),
  created_at: z.string(),
  updated_at: z.string().optional(),
});

export const commentSchema = z.object({
  id: z.number(),
  text: z.string(),
  author: authorSchema,
  question: z.number().nullable().optional(),
  answer: z.number().nullable().optional(),
  created_at: z.string(),
});

export const flagSchema = z.object({
  id: z.number(),
  reason: z.string(),
  status: z.enum(['pending', 'approved', 'rejected']),
  reporter: z.number(),
  question: z.number().nullable().optional(),
  answer: z.number().nullable().optional(),
  comment: z.number().nullable().optional(),
  created_at: z.string(),
});

export type User = z.infer<typeof userSchema>;
export type Tag = z.infer<typeof tagSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Answer = z.infer<typeof answerSchema>;
export type Comment = z.infer<typeof commentSchema>;
export type SimilarQuestion = z.infer<typeof similarSchema>;
export type Flag = z.infer<typeof flagSchema>;
