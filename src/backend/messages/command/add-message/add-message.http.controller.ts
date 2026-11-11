import { Controller, InvalidInputError, problem } from "@ingenioz-it/caits/messaging/Controller";
import type { Request } from "@ingenioz-it/caits/messaging/Request";
import { z } from "zod";
import { InvalidMessageError } from "#context/domain/error/InvalidMessageError.js";
import { AddMessageCommand, type AddMessageOutput } from "./add-message.dto.js";

/** The body that the API reads: `{ "text": "…" }`, and nothing else. */
const Body = z.strictObject({ text: z.string({ error: "The text must be a string." }) });
/** What a body that is not one says: the issues that zod found, each at its path. */
const issuesOf = ({ issues }: z.ZodError) => issues.map(({ path, message }) => ({ path, message }));

/** POST /api/messages: turns the request into an AddMessageCommand, and the output or the error into a response. */
export class AddMessageHttpController extends Controller<AddMessageCommand, AddMessageOutput> {
  protected async toDto(request: Request): Promise<AddMessageCommand> {
    const body = Body.safeParse(await request.content());
    if (!body.success) throw new InvalidInputError("Invalid body", issuesOf(body.error));
    return new AddMessageCommand(body.data.text);
  }

  protected toResponse(output: AddMessageOutput): Response {
    return Response.json(output, { status: 201 });
  }

  protected override toErrorResponse(error: unknown, request: Request): Response | Promise<Response> {
    if (error instanceof InvalidMessageError) return problem(422, "invalid-message", "Invalid message", error.message);
    return super.toErrorResponse(error, request);
  }
}
