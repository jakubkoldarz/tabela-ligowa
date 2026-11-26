import * as E from "./either.ts";
import type { Either } from "./either.ts";

export type Fields = Readonly<Record<string, unknown>>;

export const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const requireBody = (body: unknown): Either<string, Fields> =>
  isFields(body) ? E.right(body) : E.left("Treść żądania musi być obiektem JSON");

export const requireText = (fields: Fields, name: string): Either<string, string> => {
  const value = fields[name];
  return typeof value === "string" && value.trim() !== ""
    ? E.right(value.trim())
    : E.left(`Pole "${name}" musi być niepustym tekstem`);
};
