import { Token } from "@ingenioz-it/caits/Token";
import type { Message } from "#context/domain/entity/Message.js";

/**
 * The way to the messages of the server. A refusal of the server is a `Refusal`, whose detail the user reads; any other failure is an error
 * that the user cannot correct.
 */
export interface MessagesGateway {
  list(): Promise<Message[]>;
  add(text: string): Promise<void>;
  edit(id: string, text: string): Promise<void>;
  remove(id: string): Promise<void>;
}

export const MessagesGateway = new Token<MessagesGateway>();
