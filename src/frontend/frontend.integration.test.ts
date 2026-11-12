import type { Fetcher } from "@ingenioz-it/caits/di/Fetcher";
import { settled } from "@ingenioz-it/caits/state/Loadable";
import { request } from "@ingenioz-it/caits/state/request";
import { describe, expect, flushPromises, productionFrontend, test, vi } from "@ingenioz-it/caits/testing/frontend/integration";
import { Message } from "./messages/domain/entity/Message.js";
import { MessageAdditionRequested } from "./messages/event/MessageAdditionRequested.js";
import { MessagesRequested } from "./messages/event/MessagesRequested.js";

/** The API of the backend, as the test answers it: the messages that it holds, and a new one for each POST. */
const api = (messages: { id: string; text: string }[]) => vi.fn<Fetcher>(async (_input, init) => {
  if (init?.method === "POST") {
    const { text } = JSON.parse(init.body as string) as { text: string };
    messages.push({ id: `m${messages.length + 1}`, text });
    return new Response(null, { status: 201 });
  }
  return Response.json({ messages });
});

/**
 * The frontend as it runs in production: with the bindings of each di.ts, and no test.di.ts. Its gateways reach the API of the backend
 * with the fetch of the test, which answers as the backend would. The frontend has one context with a store, thus no context map yet:
 * when a second context reacts to an event of the first, the context map of the first shares it as an event of the context shared
 * (src/frontend/shared/), and the context map of the second turns it into its own events.
 */
describe("the frontend, on the production bindings", () => {
  test("asks the API of the backend for the messages, and the store keeps them", async () => {
    const fetch = api([{ id: "m1", text: "Hello" }]);

    expect(await request(productionFrontend(fetch).of("messages"), new MessagesRequested(), state => settled(state.messages))).toEqual({ status: "loaded", data: [new Message("m1", "Hello")] });
    expect(fetch).toHaveBeenCalledWith("/api/messages", undefined);
  });

  test("sends a new message to the API of the backend, then asks for the messages again", async () => {
    const fetch = api([]);
    const messages = productionFrontend(fetch).of("messages");

    messages.events.publish(new MessageAdditionRequested("Hello"));
    await flushPromises();

    expect(fetch).toHaveBeenCalledWith("/api/messages", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "Hello" }) });
    expect(messages.store.getState()).toEqual({ messages: { status: "loaded", data: [new Message("m1", "Hello")] }, change: { status: "idle" } });
  });
});
