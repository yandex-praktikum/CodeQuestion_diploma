export type AuthUser = {
  id: number;
  is_staff?: boolean;
};

export function canEditOwn(user: AuthUser | null | undefined, authorId: number | undefined): boolean {
  return Boolean(user && authorId !== undefined && user.id === authorId);
}

export function canVote(user: AuthUser | null | undefined, authorId: number): boolean {
  return Boolean(user && user.id !== authorId);
}

export function canModerate(user: AuthUser | null | undefined): boolean {
  return Boolean(user?.is_staff);
}

export function canAcceptAnswer(user: AuthUser | null | undefined, questionAuthorId: number): boolean {
  return canEditOwn(user, questionAuthorId);
}
