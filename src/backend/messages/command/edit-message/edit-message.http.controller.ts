import { Controller, InvalidInputError } from "@ingenioz-it/caits/messaging/Controller";
import type { Request } from "@ingenioz-it/caits/messaging/Request";
import { z } from "zod";
import { EditMessageCommand, type EditMessageOutput } from "./edit-message.dto.js";

/** The id is the last part of the path: /api/messages/{id}. */
const idOf = (request: Request) => {
  const { pathname } = new URL(request.url);
  return decodeURIComponent(pathname.slice(pathname.lastIndexOf("/") + 1));
};

/** The body that the API reads: `{ "text": "…" }`, and nothing else. */
const Body = z.strictObject({ text: z.string({ error: "The text must be a string." }) });
/** What a body that is not one says: the issues that zod found, each at its path. */
const issuesOf = ({ issues }: z.ZodError) => issues.map(({ path, message }) => ({ path, message }));

/** PUT /api/messages/{id}: turns the request into an EditMessageCommand, and the output or the error into a response. */
export class EditMessageHttpController extends Controller<EditMessageCommand, EditMessageOutput> {
  protected async toDto(request: Request): Promise<EditMessageCommand> {
    const body = Body.safeParse(await request.content());
    if (!body.success) throw new InvalidInputError("Invalid body", issuesOf(body.error));
    return new EditMessageCommand(idOf(request), body.data.text);
  }

  protected toResponse(output: EditMessageOutput): Response {
    return Response.json(output);
  }
}
