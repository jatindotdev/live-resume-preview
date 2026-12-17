// Serves the site on localhost the way Vercel does: clean URLs and the headers from vercel.json.
import config from "./vercel.json";

const PORT = Number(process.env.PORT ?? 4321);
const HIDDEN = /(^|\/)\.|\.\./;

Bun.serve({
  hostname: "127.0.0.1",
  port: PORT,
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (HIDDEN.test(path)) return new Response("Not found", { status: 404 });
    const target = path === "/" ? "/index.html" : path;
    const files = [target, `${target}.html`].map((name) => Bun.file(`${import.meta.dir}${name}`));
    for (const file of files) {
      if (!(await file.exists())) continue;
      const headers = new Headers(config.headers[0].headers.map(({ key, value }) => [key, value]));
      headers.set("Cache-Control", "no-store");
      return new Response(file, { headers });
    }
    return new Response("Not found", { status: 404 });
  },
});
console.log(`http://localhost:${PORT}`);
