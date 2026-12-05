import { problem } from "@ingenioz-it/caits/messaging/Controller";
import { answer } from "@ingenioz-it/caits/messaging/ErrorResponses";
import { InvalidMessageError } from "#context/domain/error/InvalidMessageError.js";
import { MessageNotFoundError } from "#context/domain/error/MessageNotFoundError.js";

/** The response of each controller of the context to the errors of its domain. */
export default [
  answer(InvalidMessageError, error => problem(422, "invalid-message", "Invalid message", error.message)),
  answer(MessageNotFoundError, error => problem(404, "message-not-found", "Message not found", error.message))
];
