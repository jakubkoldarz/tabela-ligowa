import type { Maybe } from "./maybe.ts";

export type Either<E, A> =
  | { readonly kind: "left"; readonly error: E }
  | { readonly kind: "right"; readonly value: A };

export const left = <E>(error: E): Either<E, never> => ({ kind: "left", error });

export const right = <A>(value: A): Either<never, A> => ({ kind: "right", value });

export const fromMaybe = <E, A>(maybe: Maybe<A>, error: E): Either<E, A> =>
  maybe.kind === "just" ? right(maybe.value) : left(error);

export const map = <E, A, B>(either: Either<E, A>, fn: (value: A) => B): Either<E, B> =>
  either.kind === "right" ? right(fn(either.value)) : either;

export const flatMap = <E, A, B>(
  either: Either<E, A>,
  fn: (value: A) => Either<E, B>,
): Either<E, B> => (either.kind === "right" ? fn(either.value) : either);

export const getOrElse = <E, A>(either: Either<E, A>, fallback: A): A =>
  either.kind === "right" ? either.value : fallback;

export const fold = <E, A, R>(
  either: Either<E, A>,
  onLeft: (error: E) => R,
  onRight: (value: A) => R,
): R => (either.kind === "right" ? onRight(either.value) : onLeft(either.error));
