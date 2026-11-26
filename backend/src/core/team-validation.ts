import * as E from "./either.ts";
import { requireBody, requireText } from "./fields.ts";
import type { Either } from "./either.ts";
import type { NewTeam } from "./types.ts";

const maxNameLength = 40;

const requireShortName = (name: string): Either<string, string> =>
  name.length > maxNameLength
    ? E.left(`Nazwa drużyny może mieć najwyżej ${maxNameLength} znaków`)
    : E.right(name);

export const validateNewTeam = (body: unknown): Either<string, NewTeam> =>
  E.flatMap(requireBody(body), (fields) =>
    E.map(E.flatMap(requireText(fields, "name"), requireShortName), (name) => ({ name })),
  );
