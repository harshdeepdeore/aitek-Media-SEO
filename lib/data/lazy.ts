// Keeps the MongoDB code out of the Firebase path. The module behind `load` is only imported
// when one of its functions is first called, so with DATA_BACKEND=firestore mongoose is never
// loaded and MONGODB_URI is never read. Every function reached this way must return a promise.

type Fn = (...args: unknown[]) => unknown;

export function lazyApi<T extends object>(load: () => Promise<T>, path: string[] = []): T {
  return new Proxy(function () {}, {
    // Not a promise: keeps `await` from treating the proxy as one.
    get: (_target, key) => (typeof key === "string" && key !== "then" ? lazyApi(load, [...path, key]) : undefined),
    apply: async (_target, _this, args) => {
      let parent: unknown = undefined;
      let node: unknown = await load();
      for (const key of path) {
        parent = node;
        node = (node as Record<string, unknown>)[key];
      }
      return (node as Fn).apply(parent, args);
    },
  }) as unknown as T;
}
