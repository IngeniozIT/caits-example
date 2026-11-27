/**
 * A handler publishes it when the server refuses the change on its way, or cannot be reached: `detail` tells the user why the server
 * refused it, and is undefined for a failure that the user cannot correct.
 */
export class MessagesChangeFailed {
  readonly type = "messages.change-failed" as const;
  constructor(readonly detail: string | undefined) {}
}
