import { isIP } from "node:net";

export default function validateCidrs(key, value, fail) {
  for (const cidr of value.split(",").map((item) => item.trim())) {
    const [ip, prefix, ...extra] = cidr.split("/");
    const version = isIP(ip);
    const bits = Number(prefix);
    if (
      extra.length > 0 ||
      !/^\d+$/u.test(prefix ?? "") ||
      !version ||
      !Number.isInteger(bits) ||
      bits < 0 ||
      bits > (version === 4 ? 32 : 128)
    )
      fail(`${key} contains an invalid network prefix`);
  }
}
