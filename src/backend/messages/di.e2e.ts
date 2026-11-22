import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { bind } from "@ingenioz-it/caits/di/Container";
import { DataDirectory } from "./domain/value-object/DataDirectory.js";

/**
 * The dependencies of the context in the end-to-end tests (ENVIRONMENT=e2e, in .infra/e2e.env), over those of di.ts. The backend of each
 * test keeps its messages in a new folder of tmp/e2e/: each test starts from an empty board, and the tests run at once.
 */
export default [
  bind(DataDirectory).toFactory(() => new DataDirectory(join("tmp/e2e", randomUUID())))
];
