import { defineStore, on } from "@ingenioz-it/caits/state/defineStore";
import type { Loadable } from "@ingenioz-it/caits/state/Loadable";
import { AddMessageCommand } from "#context/command/add-message/add-message.dto.js";
import { EditMessageCommand } from "#context/command/edit-message/edit-message.dto.js";
import { RemoveMessageCommand } from "#context/command/remove-message/remove-message.dto.js";
import type { Message } from "#context/domain/entity/Message.js";
import { MessageAdditionRequested } from "#context/event/MessageAdditionRequested.js";
import { MessageEditRequested } from "#context/event/MessageEditRequested.js";
import { MessageRemovalRequested } from "#context/event/MessageRemovalRequested.js";
import { MessagesChanged } from "#context/event/MessagesChanged.js";
import { MessagesChangeFailed } from "#context/event/MessagesChangeFailed.js";
import { MessagesLoaded } from "#context/event/MessagesLoaded.js";
import { MessagesLoadFailed } from "#context/event/MessagesLoadFailed.js";
import { MessagesRequested } from "#context/event/MessagesRequested.js";
import { ListMessagesQuery } from "#context/query/list-messages/list-messages.dto.js";

/** What the user can change on the board. */
export type Change = "addition" | "edit" | "removal";

export type MessagesState = {
  messages: Loadable<Message[]>;
  /** The last change that the user asked for. One change at a time: the store sends no other while one is on its way. */
  change: { status: "idle" } | { status: "pending"; change: Change } | { status: "failed"; change: Change; detail: string | undefined };
};

const onItsWay = (state: MessagesState): boolean => state.change.status === "pending";

/** A change that the user asks for. One change at a time: while another is on its way, the store keeps it and sends nothing. */
const change = <E>(kind: Change, command: (event: E) => object) => ({
  reduce: (state: MessagesState): MessagesState => onItsWay(state) ? state : { ...state, change: { status: "pending", change: kind } },
  send: (state: MessagesState, event: E) => onItsWay(state) ? undefined : command(event)
});

/** The messages store, one line per event. When a handler publishes `MessagesChanged`, the store asks for the messages again. */
export default defineStore<MessagesState>({ messages: { status: "idle" }, change: { status: "idle" } }, [
  on(MessagesRequested, { reduce: state => ({ ...state, messages: { status: "loading" } }), send: () => new ListMessagesQuery() }),
  on(MessagesLoaded, { reduce: (state, event) => ({ ...state, messages: { status: "loaded", data: event.messages } }) }),
  on(MessagesLoadFailed, { reduce: (state, event) => ({ ...state, messages: { status: "failed", detail: event.detail } }) }),
  on(MessageAdditionRequested, change("addition", event => new AddMessageCommand(event.text))),
  on(MessageEditRequested, change("edit", event => new EditMessageCommand(event.id, event.text))),
  on(MessageRemovalRequested, change("removal", event => new RemoveMessageCommand(event.id))),
  on(MessagesChanged, { reduce: state => ({ ...state, change: { status: "idle" } }), send: () => new ListMessagesQuery() }),
  // One change at a time: the failure is the one of the change on its way.
  on(MessagesChangeFailed, {
    reduce: (state, event) => state.change.status === "pending" ? { ...state, change: { status: "failed", change: state.change.change, detail: event.detail } } : state
  })
]);
