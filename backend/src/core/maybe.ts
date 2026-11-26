export type Maybe<T> =
  | { readonly kind: "just"; readonly value: T }
  | { readonly kind: "nothing" };

export const just = <T>(value: T): Maybe<T> => ({ kind: "just", value });

export const nothing: Maybe<never> = { kind: "nothing" };

export const fromNullable = <T>(value: T | null | undefined): Maybe<T> =>
  value === null || value === undefined ? nothing : just(value);

export const map = <T, U>(maybe: Maybe<T>, fn: (value: T) => U): Maybe<U> =>
  maybe.kind === "just" ? just(fn(maybe.value)) : nothing;

export const flatMap = <T, U>(maybe: Maybe<T>, fn: (value: T) => Maybe<U>): Maybe<U> =>
  maybe.kind === "just" ? fn(maybe.value) : nothing;

export const getOrElse = <T>(maybe: Maybe<T>, fallback: T): T =>
  maybe.kind === "just" ? maybe.value : fallback;

export const fold = <T, R>(maybe: Maybe<T>, onNothing: () => R, onJust: (value: T) => R): R =>
  maybe.kind === "just" ? onJust(maybe.value) : onNothing();
