import * as M from "./maybe.ts";
import type { Maybe } from "./maybe.ts";

export const findById = <T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
): Maybe<T> => M.fromNullable(items.find((item) => item.id === id));
