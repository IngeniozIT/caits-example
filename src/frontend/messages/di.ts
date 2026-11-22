import type { Container } from "@ingenioz-it/caits/di/Container";
import { MessagesGateway } from "./domain/port/messages-gateway/MessagesGateway.js";
import { FakeMessagesGateway } from "./infra/messages-gateway/fake-messages-gateway.js";
import { HttpMessagesGateway } from "./infra/messages-gateway/http-messages-gateway.js";

/**
 * The entries of the context: the gateway asks the API of the backend for the messages. In the tests of Vitest (ENVIRONMENT=test, in
 * .infra/test.env), a fake gateway answers.
 */
export default (container: Container) => {
  container.setAlias(MessagesGateway, HttpMessagesGateway);

  container.inEnvironment("test", container => {
    container.setAlias(MessagesGateway, FakeMessagesGateway);
  });
};
