import { get } from "node:https";

export default function dashboard({ origin, router, revision }, token, send = get) {
  return new Promise((resolve, reject) => {
    const req = send(
      origin + "/api/status",
      {
        agent: false,
        rejectUnauthorized: true,
        signal: AbortSignal.timeout(10000),
        headers: {
          authorization: "Bearer " + token,
          "x-core-router": router,
          "x-core-revision": revision,
          accept: "application/json",
          "cache-control": "no-store",
        },
      },
      (response) => {
        const code = response.statusCode;
        if (code !== 200) {
          response.destroy();
          resolve({ error: code === 403 ? "denied" : code === 409 ? "stale" : "unavailable" });
          return;
        }
        const chunks = [];
        let size = 0;
        response.on("error", reject);
        response.on("data", (chunk) => {
          size += chunk.length;
          if (size > 8388608) response.destroy(new Error("Response too large."));
          else chunks.push(chunk);
        });
        response.on("end", () => {
          try {
            const value = JSON.parse(Buffer.concat(chunks).toString());
            if (
              value.router !== router ||
              value.revision !== revision ||
              value.scope !== "read" ||
              value.ok !== true ||
              JSON.stringify(value).includes(token)
            )
              throw new Error();
            resolve({ value });
          } catch {
            resolve({ error: "invalid" });
          }
        });
      },
    );
    req.on("error", reject);
  });
}
