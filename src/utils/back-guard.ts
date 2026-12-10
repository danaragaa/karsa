interface BackHandlerEntry {
  token: symbol;
  handler: () => void;
}

const handlers: BackHandlerEntry[] = [];

export function registerBackHandler(handler: () => void): () => void {
  const entry = { token: Symbol('back-handler'), handler };
  handlers.push(entry);
  return () => {
    const index = handlers.findIndex((item) => item.token === entry.token);
    if (index !== -1) handlers.splice(index, 1);
  };
}

export function dispatchBackHandler(): boolean {
  const current = handlers.at(-1);
  if (!current) return false;
  current.handler();
  return true;
}
