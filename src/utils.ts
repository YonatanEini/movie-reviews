// Copies only allowed keys, so clients cannot set server-owned fields (createdBy, user, movie...).
export const pick = (body: Record<string, unknown> = {}, keys: string[]) =>
  Object.fromEntries(keys.filter((k) => k in body).map((k) => [k, body[k]]));
