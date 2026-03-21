class BrowserOnlyDatabase {
  constructor() {
    throw new Error('better-sqlite3 is Node-only and must not be imported in browser bundles.');
  }
}

export default BrowserOnlyDatabase;
