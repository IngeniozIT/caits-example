/** The handler publishes it when the server cannot give the messages: `detail` tells the user why, unless the user cannot correct it. */
export class MessagesLoadFailed {
  readonly type = "messages.load-failed" as const;
  constructor(readonly detail: string | undefined) {}
}
