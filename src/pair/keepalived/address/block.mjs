export default function extractVirtualAddressBlock(body) {
  return body.match(/virtual_ipaddress\s*\{([^}]*)\}/u)?.[1] ?? null;
}
