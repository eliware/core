import { request } from "node:https";
export default function accessRequest({ router, revision, origin }, scope, token, send = request) {
  const body = JSON.stringify({ router, revision, scope });
  return new Promise((resolve, reject) => {
    const req = send(
      origin + "/api/cli/access",
      {
        method: "POST",
        agent: false,
        rejectUnauthorized: true,
        headers: {
          authorization: "Bearer " + token,
          "content-type": "application/json",
          "content-length": Buffer.byteLength(body),
        },
      },
      (response) => {
        const chunks = [];
        let size = 0;
        response.on("error", reject);
        response.on("data", (chunk) => {
          size += chunk.length;
          if (size > 4096) response.destroy(new Error("Large response."));
          else chunks.push(chunk);
        });
        response.on("end", () => {
          try {
            const code = response.statusCode;
            if (code !== 200)
              return resolve({
                error: code === 403 ? "denied" : code === 409 ? "stale" : "unavailable",
              });
            const result = JSON.parse(Buffer.concat(chunks).toString());
            if (
              result.router !== router ||
              result.scope !== scope ||
              result.revision !== revision ||
              result.ok !== true
            )
              throw new Error();
            resolve({ ok: true, router, revision, scope });
          } catch {
            reject(new Error("Invalid response."));
          }
        });
      },
    );
    req.on("error", reject);
    req.setTimeout(10000, () => req.destroy(new Error("Timeout.")));
    req.end(body);
  });
}
