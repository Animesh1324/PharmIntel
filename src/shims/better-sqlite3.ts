type Statement = {
  all: (..._params: unknown[]) => unknown[];
  get: (..._params: unknown[]) => unknown;
  run: (..._params: unknown[]) => { changes: number; lastInsertRowid: number };
};

const warn = (message: string): void => {
  if (typeof console !== 'undefined') {
    console.warn(message);
  }
};

class BrowserDatabase {
  constructor(_path: string, _options?: Record<string, unknown>) {
    warn('[better-sqlite3 shim] SQLite is not available in the browser bundle.');
  }

  pragma(_sql: string): void {
    // no-op in browser shim
  }

  close(): void {
    // no-op in browser shim
  }

  prepare(_sql: string): Statement {
    return {
      all: () => [],
      get: () => null,
      run: () => ({ changes: 0, lastInsertRowid: 0 }),
    };
  }

  transaction<T>(callback: () => T): () => T {
    return callback;
  }
}

export default BrowserDatabase;
