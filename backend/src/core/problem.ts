export type Problem = {
  readonly kind: "invalid" | "not-found" | "conflict";
  readonly message: string;
};

export const invalid = (message: string): Problem => ({ kind: "invalid", message });

export const notFound = (message: string): Problem => ({ kind: "not-found", message });

export const conflict = (message: string): Problem => ({ kind: "conflict", message });
