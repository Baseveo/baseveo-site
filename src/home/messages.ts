/** The demo has two local clients. Visibility models SELECT on an inserted row. */
export const people = ['Alice', 'Sam'] as const;

/** A row in the in-memory message history. */
export interface Message {
  author: typeof people[number];
  body: string;
  shared: boolean;
}

/** The starting history can be restored without retaining any visitor input. */
export const initialMessages = [
  { author: 'Sam', body: 'Ready to ship the new site?', shared: true },
  { author: 'Alice', body: 'Just checking the mobile layout.', shared: true },
  { author: 'Alice', body: 'Remember to update the screenshots.', shared: false },
] as const satisfies readonly Message[];

/** Keep input local and limit message size before rendering. */
export function addMessage(history: readonly Message[], draft: Message, reader: Message['author']): readonly Message[] {
  if (!canRead(draft, reader)) return history;
  const body = draft.body.trim();
  if (!body || body.length > 160) return history;
  return [...history.slice(-49), { ...draft, body }];
}

function canRead(message: Message, reader: Message['author']) {
  return message.shared || message.author === reader;
}

/** Return only the messages delivered to the specified signed-in reader. */
export function visibleMessages(history: readonly Message[], reader: Message['author']) {
  return history.filter(message => canRead(message, reader));
}
