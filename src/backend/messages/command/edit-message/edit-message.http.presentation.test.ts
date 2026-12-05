import { describe, presentationScenario, test } from "@ingenioz-it/caits/testing/backend/presentation";
import { EditMessageCommand, EditMessageOutput } from "./edit-message.dto.js";

const problemHeaders = { "content-type": "application/problem+json" };

describe("editing a message over HTTP", () => {
  test("hands the id of the path and the text to the application, and answers with the message", async ({ app }) => {
    await presentationScenario(app)
      .givenTheRequest("PUT", "/api/messages/message%201", { text: "Hello again" })
      .expectItToSend(new EditMessageCommand("message 1", "Hello again"))
      .givenTheApplicationReplies(new EditMessageOutput("message 1", "Hello again"))
      .expectTheResponseToBe(200, { id: "message 1", text: "Hello again" });
  });

  test("refuses a body that is not JSON", async ({ app }) => {
    await presentationScenario(app)
      .givenTheRequest("PUT", "/api/messages/m1", "{not json")
      .expectTheResponseToBe(400, { type: "urn:caits:problem:invalid-request-body", title: "Invalid request body", status: 400, detail: "Invalid JSON" }, problemHeaders);
  });

  test.for([
    { scenario: "the text is not a string", requestBody: { text: 5 }, issue: { path: ["text"], message: "The text must be a string." } },
    { scenario: "the text is missing", requestBody: {}, issue: { path: ["text"], message: "The text must be a string." } },
    { scenario: "the body is null", requestBody: null, issue: { path: [], message: "Invalid input: expected object, received null" } },
    { scenario: "the body holds more than a text", requestBody: { text: "Hi", author: "Ada" }, issue: { path: [], message: 'Unrecognized key: "author"' } }
  ])("refuses the request when $scenario, and tells why", async ({ requestBody, issue }, { app }) => {
    await presentationScenario(app)
      .givenTheRequest("PUT", "/api/messages/m1", requestBody)
      .expectTheResponseToBe(422, {
        type: "urn:caits:problem:invalid-request-body",
        title: "Invalid request body",
        status: 422,
        detail: "Invalid body",
        issues: [issue]
      }, problemHeaders);
  });

  test("reports an unexpected failure as an internal error", async ({ app }) => {
    await presentationScenario(app)
      .givenTheRequest("PUT", "/api/messages/m1", { text: "Hello" })
      .expectItToSend(new EditMessageCommand("m1", "Hello"))
      .givenTheApplicationFails(new Error("disk full"))
      .expectTheResponseToBe(500, { type: "urn:caits:problem:internal-server-error", title: "Internal server error", status: 500 }, problemHeaders);
  });
});
