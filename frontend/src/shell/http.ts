import * as E from "../core/either.ts";
import { errorMessageOf } from "../core/decode.ts";
import type { Either } from "../core/either.ts";
import type { HttpRequest } from "../core/requests.ts";

export const send = async (request: HttpRequest): Promise<Either<string, unknown>> => {
  try {
    const response = await fetch(request.path, {
      method: request.method,
      headers: { "Content-Type": "application/json" },
      body: request.body === undefined ? undefined : JSON.stringify(request.body),
    });
    const body: unknown = await response.json();
    return response.ok ? E.right(body) : E.left(errorMessageOf(body));
  } catch {
    return E.left("Nie udało się połączyć z serwerem");
  }
};
