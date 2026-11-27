import { describe, expect, test } from "@ingenioz-it/caits/testing/frontend/infra";
import { Refusal } from "@ingenioz-it/caits/Refusal";
import { Message } from "#context/domain/entity/Message.js";
import type { MessagesGateway } from "./MessagesGateway.js";

/** The other side: the server, or what stands for it. `unavailable`: nothing reaches it. `refusal`: why it refuses each change. */
type Server = { messages: Message[]; unavailable?: boolean; refusal?: string };

const textsOf = async (gateway: MessagesGateway) => (await gateway.list()).map(message => message.text);

/** What every adapter of MessagesGateway does. The test of each adapter runs it. */
export function describeMessagesGatewayContract(name: string, create: (server: Server) => MessagesGateway) {
  describe(`MessagesGateway contract: ${name}`, () => {
    test("answers with the messages that the other side holds", async () => {
      expect(await create({ messages: [new Message("m1", "Hello")] }).list()).toStrictEqual([new Message("m1", "Hello")]);
    });

    test("an unavailable other side is an error that the user cannot correct, for the list and for each change", async () => {
      const gateway = create({ messages: [new Message("m1", "Hello")], unavailable: true });
      await expect(gateway.list()).rejects.toThrow();
      await expect(gateway.add("Bye")).rejects.toThrow();
      await expect(gateway.edit("m1", "Hello again")).rejects.toThrow();
      await expect(gateway.remove("m1")).rejects.toThrow();
      await expect(gateway.list()).rejects.not.toBeInstanceOf(Refusal);
      await expect(gateway.add("Bye")).rejects.not.toBeInstanceOf(Refusal);
    });

    test("adds a message: the list then ends with it", async () => {
      const gateway = create({ messages: [new Message("m1", "Hello")] });
      await gateway.add("Bye");
      expect(await textsOf(gateway)).toEqual(["Hello", "Bye"]);
    });

    test("edits a message: the list then gives its new text", async () => {
      const gateway = create({ messages: [new Message("m1", "Hello"), new Message("m2", "Bye")] });
      await gateway.edit("m1", "Hello again");
      expect(await gateway.list()).toStrictEqual([new Message("m1", "Hello again"), new Message("m2", "Bye")]);
    });

    test("removes a message, and only it", async () => {
      const gateway = create({ messages: [new Message("m1", "Hello"), new Message("m2", "Bye")] });
      await gateway.remove("m1");
      expect(await gateway.list()).toStrictEqual([new Message("m2", "Bye")]);
    });

    test("a refusal carries its detail, for the user, and changes nothing", async () => {
      const gateway = create({ messages: [new Message("m1", "Hello")], refusal: "A message cannot be empty." });
      await expect(gateway.add(" ")).rejects.toStrictEqual(new Refusal("A message cannot be empty."));
      await expect(gateway.edit("m1", " ")).rejects.toStrictEqual(new Refusal("A message cannot be empty."));
      await expect(gateway.remove("m1")).rejects.toStrictEqual(new Refusal("A message cannot be empty."));
      expect(await textsOf(gateway)).toEqual(["Hello"]);
    });
  });
}
