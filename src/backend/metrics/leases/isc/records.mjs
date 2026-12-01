import parseIscTime from "./time.mjs";

export default function parseIscLeaseRecords(source) {
  return [...source.matchAll(/lease\s+(\S+)\s*\{([\s\S]*?)\}/gu)].map(([, address, body]) => ({
    address,
    expiresAt: parseIscTime(body.match(/ends\s+(?:\d+\s+)?([^;]+);/u)?.[1]?.trim()),
    startedAt: parseIscTime(body.match(/starts\s+(?:\d+\s+)?([^;]+);/u)?.[1]?.trim()),
    binding: body.match(/binding state\s+(\w+)/u)?.[1],
  }));
}
