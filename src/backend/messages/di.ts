import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { Container } from "@ingenioz-it/caits/di/Container";
import { MessageRepository } from "./domain/port/message-repository/MessageRepository.js";
import { FileMessageRepository } from "./infra/message-repository/file-message-repository.js";
import { InMemoryMessageRepository } from "./infra/message-repository/in-memory-message-repository.js";

/**
 * The entries of the context. The messages go in the file tmp/messages.json. In the end-to-end tests (ENVIRONMENT=e2e, in
 * .infra/e2e.env), the backend of each test keeps its messages in a new folder of tmp/e2e/: each test starts from an empty board, and
 * the tests run at once. In the tests of Vitest (ENVIRONMENT=test, in .infra/test.env), the messages stay in memory.
 */
export default (container: Container) => {
  container.setLazy(MessageRepository, () => new FileMessageRepository("tmp/messages.json"));

  container.inEnvironment("e2e", container => {
    container.setLazy(MessageRepository, () => new FileMessageRepository(join("tmp/e2e", randomUUID(), "messages.json")));
  });

  container.inEnvironment("test", container => {
    container.setAlias(MessageRepository, InMemoryMessageRepository);
  });
};
