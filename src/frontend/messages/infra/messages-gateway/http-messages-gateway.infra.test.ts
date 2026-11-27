import { afterEach, describe, httpScenario, test, vi } from "@ingenioz-it/caits/testing/frontend/infra";
import { Refusal } from "@ingenioz-it/caits/Refusal";
import { Message } from "#context/domain/entity/Message.js";
import { describeMessagesGatewayContract } from "#context/domain/port/messages-gateway/MessagesGateway.contract.js";
import { HttpMessagesGateway } from "./http-messages-gateway.js";

afterEach(() => vi.unstubAllGlobals());

/** A small API of messages, as the backend answers. */
describeMessagesGatewayContract("Http", ({ messages, unavailable, refusal }) => {
  let held = messages.map(({ id, text }) => ({ id, text }));
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (unavailable) return new Response("down", { status: 503 });
    if (method === "GET") return Response.json({ messages: held });
    if (refusal !== undefined) return Response.json({ type: "urn:caits:problem:invalid-message", title: "Invalid message", status: 422, detail: refusal }, { status: 422 });
    const id = decodeURIComponent(url.split("/").at(-1) ?? "");
    const text = method === "DELETE" ? "" : (JSON.parse(init?.body as string) as { text: string }).text;
    if (method === "POST") held = [...held, { id: `m${held.length + 1}`, text }];
    if (method === "PUT") held = held.map(message => message.id === id ? { id, text } : message);
    if (method === "DELETE") held = held.filter(message => message.id !== id);
    return new Response(null, { status: 204 });
  }));
  return new HttpMessagesGateway();
});

describe("HttpMessagesGateway on the wire", () => {
  const gateway = httpScenario(fetcher => new HttpMessagesGateway(fetcher));

  test("asks the API for the messages through the fetcher it is given, and reads them", async () => {
    await gateway
      .givenTheCall(messages => messages.list())
      .expectTheRequest("GET", "/api/messages")
      .givenTheServerReplies(200, { messages: [{ id: "m1", text: "Hello" }] })
      .expectTheResultToBe([new Message("m1", "Hello")]);
  });

  test("posts a new message as JSON", async () => {
    await gateway
      .givenTheCall(messages => messages.add("Hello"))
      .expectTheRequest("POST", "/api/messages", { text: "Hello" })
      .givenTheServerReplies(201, { id: "m1", text: "Hello" })
      .expectTheCallToEnd();
  });

  test("puts the new text at the address of the message", async () => {
    await gateway
      .givenTheCall(messages => messages.edit("a b", "Hello"))
      .expectTheRequest("PUT", "/api/messages/a%20b", { text: "Hello" })
      .givenTheServerReplies(200, { id: "a b", text: "Hello" })
      .expectTheCallToEnd();
  });

  test("deletes the message at its address", async () => {
    await gateway
      .givenTheCall(messages => messages.remove("a b"))
      .expectTheRequest("DELETE", "/api/messages/a%20b")
      .givenTheServerReplies(204)
      .expectTheCallToEnd();
  });

  test("a refusal of the server gives the detail of its problem", async () => {
    await gateway
      .givenTheCall(messages => messages.add(" "))
      .expectTheRequest("POST", "/api/messages", { text: " " })
      .givenTheServerReplies(422, { type: "urn:caits:problem:invalid-message", title: "Invalid message", status: 422, detail: "A message cannot be empty." })
      .expectTheErrorToBe(new Refusal("A message cannot be empty."));
  });

  test("a failure without an explanation is reported by its status", async () => {
    await gateway
      .givenTheCall(messages => messages.remove("m1"))
      .expectTheRequest("DELETE", "/api/messages/m1")
      .givenTheServerReplies(503, "down")
      .expectTheErrorToBe(new Error("HTTP 503"));
  });
});
