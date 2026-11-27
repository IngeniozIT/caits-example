import { settled, type Settled } from "@ingenioz-it/caits/state/Loadable";
import type { Message } from "#context/domain/entity/Message.js";
import type { Change, MessagesState } from "#context/presentation/store/messagesStore.js";

/** The messages that the board lists, as plain data that Marko can send to the browser, or the alert that it could not load them. */
export type MessageList = { messages: { id: string; text: string }[]; failure: string | undefined };

export type MessageBoardViewModel = {
  list?: MessageList;
  /** The change on its way, if any: the buttons are disabled until it is answered. */
  pending: Change | undefined;
  /** Why the server refused the last addition: the form of the addition shows it. */
  additionError: string | undefined;
  /** Why the server refused the last edit or removal, or that the last change failed: the board shows it above the list. */
  changeError: string | undefined;
};

export const listOf = (messages: Settled<Message[]>): MessageList =>
  messages.status === "loaded" ? { messages: messages.data.map(({ id, text }) => ({ id, text })), failure: undefined } : { messages: [], failure: messages.detail === undefined ? "The messages could not be loaded." : `The messages could not be loaded: ${messages.detail}` };

/** What the board shows of the store. */
export function presentMessageBoard(state: MessagesState): MessageBoardViewModel {
  const loaded = settled(state.messages);
  const list = loaded && listOf(loaded);
  const { change } = state;
  const failure = change.status === "failed" ? change : undefined;
  const refusedAddition = failure?.change === "addition" && failure.detail !== undefined;
  return {
    list,
    pending: change.status === "pending" ? change.change : undefined,
    additionError: refusedAddition ? failure.detail : undefined,
    changeError: failure && !refusedAddition ? failure.detail ?? "The change could not be saved." : undefined
  };
}

export const idleMessageBoardViewModel = presentMessageBoard({ messages: { status: "idle" }, change: { status: "idle" } });
