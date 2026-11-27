import { Refusal } from "@ingenioz-it/caits/Refusal";
import { Message } from "#context/domain/entity/Message.js";
import type { MessagesGateway } from "#context/domain/port/messages-gateway/MessagesGateway.js";

/** Stands for the server in the tests (see di.ts). The messages it adds get the ids message-1, message-2… */
export class FakeMessagesGateway implements MessagesGateway {
  private held: Message[];
  private added = 0;
  private failure: Error | undefined;
  private refusal: string | undefined;

  constructor(messages: Message[] = []) { this.held = [...messages]; }

  /** From now on, the server cannot be reached: listing the messages and each change fail with this error. */
  failWith(failure: Error): void { this.failure = failure; }

  /** From now on, the server refuses every change, with this detail. */
  refuseWith(detail: string): void { this.refusal = detail; }

  list(): Promise<Message[]> {
    return this.failure === undefined ? Promise.resolve([...this.held]) : Promise.reject(this.failure);
  }

  add(text: string): Promise<void> {
    return this.change(() => {
      this.added += 1;
      this.held = [...this.held, new Message(`message-${this.added}`, text)];
    });
  }

  edit(id: string, text: string): Promise<void> {
    return this.change(() => { this.held = this.held.map(message => message.id === id ? new Message(id, text) : message); });
  }

  remove(id: string): Promise<void> {
    return this.change(() => { this.held = this.held.filter(message => message.id !== id); });
  }

  private change(apply: () => void): Promise<void> {
    if (this.failure !== undefined) return Promise.reject(this.failure);
    if (this.refusal !== undefined) return Promise.reject(new Refusal(this.refusal));
    apply();
    return Promise.resolve();
  }
}
