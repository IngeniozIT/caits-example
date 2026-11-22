import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { Container } from "@ingenioz-it/caits/di/Container";
import { MessageRepository } from "./domain/port/message-repository/MessageRepository.js";
import { DataDirectory } from "./domain/value-object/DataDirectory.js";
import { FileMessageRepository } from "./infra/message-repository/file-message-repository.js";
import { InMemoryMessageRepository } from "./infra/message-repository/in-memory-message-repository.js";

/**
 * The entries of the context. The messages go in the file tmp/messages.json. In the end-to-end tests (ENVIRONMENT=e2e, in
 * .infra/e2e.env), the backend of each test keeps its messages in a new folder of tmp/e2e/: each test starts from an empty board, and
 * the tests run at once. In the tests of Vitest (ENVIRONMENT=test, in .infra/test.env), the messages stay in memory. When a second
 * context keeps files, DataDirectory moves to the domain of shared, and its entry to src/backend/shared/di.ts.
 */
export default (container: Container) => {
  container.setValue(DataDirectory, new DataDirectory("tmp"));
  container.setLazy(MessageRepository, container => new FileMessageRepository(container.get(DataDirectory), "messages.json"));

  container.inEnvironment("e2e", container => {
    container.setLazy(DataDirectory, () => new DataDirectory(join("tmp/e2e", randomUUID())));
  });

  container.inEnvironment("test", container => {
    container.setAlias(MessageRepository, InMemoryMessageRepository);
  });
};
