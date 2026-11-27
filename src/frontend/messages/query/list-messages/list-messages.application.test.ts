import { applicationScenario, describe, test } from "@ingenioz-it/caits/testing/frontend/application";
import { MessagesLoaded } from "#context/event/MessagesLoaded.js";
import { MessagesLoadFailed } from "#context/event/MessagesLoadFailed.js";
import { Message } from "#context/domain/entity/Message.js";
import { MessagesGateway } from "#context/domain/port/messages-gateway/MessagesGateway.js";
import { FakeMessagesGateway } from "#context/infra/messages-gateway/fake-messages-gateway.js";
import { ListMessagesQuery } from "./list-messages.dto.js";

describe("list messages", () => {
  test("announces the messages that the gateway gives", async ({ app }) => {
    app.use(MessagesGateway, new FakeMessagesGateway([new Message("m1", "Hello")]));

    await applicationScenario(app)
      .givenTheDto(new ListMessagesQuery())
      .expectItToPublish(new MessagesLoaded([new Message("m1", "Hello")]));
  });

  test("a failure that the user cannot correct is announced without a detail", async ({ app }) => {
    app.use(MessagesGateway, new FakeMessagesGateway()).failWith(new Error("HTTP 503"));

    await applicationScenario(app)
      .givenTheDto(new ListMessagesQuery())
      .expectItToPublish(new MessagesLoadFailed(undefined));
  });
});
