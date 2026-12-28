import { api } from '@/shared/api/client';
import {
  answerSchema,
  commentSchema,
  flagSchema,
  paginatedQuestionsSchema,
  questionSchema,
  similarSchema,
  tagSchema,
  userSchema,
  type Answer,
  type Comment,
  type Flag,
  type Question,
  type SimilarQuestion,
  type Tag,
  type User,
} from '@/entities/types';
import { z } from 'zod';

const loginSchema = z.object({ auth_token: z.string() });

export const endpoints = {
  register: (body: { email: string; username: string; password: string }) =>
    api.post('/users/', body).then((data) => userSchema.parse(data)),
  login: (body: { email: string; password: string }) =>
    api.post('/auth/token/login/', body).then((data) => loginSchema.parse(data)),
  logout: () => api.post('/auth/token/logout/'),
  me: (signal?: AbortSignal) => api.get('/users/me/', signal).then((data) => userSchema.parse(data)),
  patchMe: (body: Partial<Pick<User, 'username' | 'first_name' | 'last_name'>>) =>
    api.patch('/users/me/', body).then((data) => userSchema.parse(data)),
  setPassword: (body: { current_password: string; new_password: string }) =>
    api.post('/users/set_password/', body),
  putAvatar: (avatar: string) => api.put<{ avatar: string }>('/users/me/avatar/', { avatar }),
  deleteAvatar: () => api.delete('/users/me/avatar/'),
  tags: (name?: string, signal?: AbortSignal) => {
    const query = name ? `?name=${encodeURIComponent(name)}` : '';
    return api.get(`/tags/${query}`, signal).then((data) => z.array(tagSchema).parse(data));
  },
  questions: (params: URLSearchParams, signal?: AbortSignal) =>
    api
      .get(`/questions/?${params.toString()}`, signal)
      .then((data) => paginatedQuestionsSchema.parse(data)),
  question: (id: number, signal?: AbortSignal) =>
    api.get(`/questions/${id}/`, signal).then((data) => questionSchema.parse(data)),
  createQuestion: (body: { title: string; body: string; tags: number[] }) =>
    api.post('/questions/', body).then((data) => questionSchema.parse(data)),
  patchQuestion: (id: number, body: { title?: string; body?: string; tags?: number[] }) =>
    api.patch(`/questions/${id}/`, body).then((data) => questionSchema.parse(data)),
  deleteQuestion: (id: number) => api.delete(`/questions/${id}/`),
  closeQuestion: (id: number) =>
    api.post(`/questions/${id}/close/`).then((data) => questionSchema.parse(data)),
  similar: (q: string, limit = 5, signal?: AbortSignal) =>
    api
      .get(`/questions/similar/?q=${encodeURIComponent(q)}&limit=${limit}`, signal)
      .then((data) => z.array(similarSchema).parse(data)),
  similarById: (id: number, signal?: AbortSignal) =>
    api
      .get(`/questions/${id}/similar/?limit=5`, signal)
      .then((data) => z.array(similarSchema).parse(data)),
  voteQuestion: (id: number, value: 1 | -1) =>
    api.post(`/questions/${id}/vote/`, { value }).then((data) => questionSchema.parse(data)),
  answers: (questionId: number, signal?: AbortSignal) =>
    api
      .get(`/questions/${questionId}/answers/`, signal)
      .then((data) => z.array(answerSchema).parse(data)),
  createAnswer: (questionId: number, body: string) =>
    api
      .post(`/questions/${questionId}/answers/`, { body })
      .then((data) => answerSchema.parse(data)),
  patchAnswer: (id: number, body: string) =>
    api.patch(`/answers/${id}/`, { body }).then((data) => answerSchema.parse(data)),
  deleteAnswer: (id: number) => api.delete(`/answers/${id}/`),
  acceptAnswer: (id: number) =>
    api.post(`/answers/${id}/accept/`).then((data) => answerSchema.parse(data)),
  voteAnswer: (id: number, value: 1 | -1) =>
    api.post(`/answers/${id}/vote/`, { value }).then((data) => answerSchema.parse(data)),
  comments: (params: { question?: number; answer?: number }, signal?: AbortSignal) => {
    const search = new URLSearchParams();
    if (params.question) search.set('question', String(params.question));
    if (params.answer) search.set('answer', String(params.answer));
    return api
      .get(`/comments/?${search.toString()}`, signal)
      .then((data) => z.array(commentSchema).parse(data));
  },
  createComment: (body: { text: string; question?: number; answer?: number }) =>
    api.post('/comments/', body).then((data) => commentSchema.parse(data)),
  deleteComment: (id: number) => api.delete(`/comments/${id}/`),
  createFlag: (body: { reason: string; question?: number; answer?: number; comment?: number }) =>
    api.post('/flags/', body).then((data) => flagSchema.parse(data)),
  flags: (signal?: AbortSignal) =>
    api.get('/flags/', signal).then((data) => z.array(flagSchema).parse(data)),
  resolveFlag: (id: number, action: 'hide' | 'approve') =>
    api.post(`/flags/${id}/resolve/`, { action }).then((data) => flagSchema.parse(data)),
};

export type { Answer, Comment, Flag, Question, SimilarQuestion, Tag, User };
