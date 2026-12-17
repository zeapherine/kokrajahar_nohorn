// Stand-ins for the request context Next.js would normally provide.
const jar = new Map<string, string>();

export const nextMocks = {
  jar,
  cookieOptions: new Map<string, Record<string, unknown>>(),
  cookieStore: {
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string, options: Record<string, unknown>) => {
      jar.set(name, value);
      nextMocks.cookieOptions.set(name, options);
    },
    delete: (name: string) => void jar.delete(name),
  },
  Redirect: class Redirect extends Error {
    constructor(public url: string) {
      super(`redirect:${url}`);
    }
  },
};

export const blobStore = new Map<string, { body: Buffer; contentType: string; access: string }>();
