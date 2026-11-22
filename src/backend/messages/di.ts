import { bind } from "@ingenioz-it/caits/di/Container";
import { MessageRepository } from "./domain/port/message-repository/MessageRepository.js";
import { DataDirectory } from "./domain/value-object/DataDirectory.js";
import { FileMessageRepository } from "./infra/message-repository/file-message-repository.js";

/**
 * The dependencies of the context, in production. The messages go in the file tmp/messages.json. A di.<environment>.ts replaces some of
 * them in its environment: di.e2e.ts gives each backend of the end-to-end tests a folder of its own. When a second context keeps files,
 * DataDirectory moves to the domain of shared, and its bindings to src/backend/shared/.
 */
export default [
  bind(MessageRepository).to(FileMessageRepository).with({ fileName: "messages.json" }),
  bind(DataDirectory).toValue(new DataDirectory("tmp"))
];
