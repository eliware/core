import collectVrrp from "../vrrp.mjs";

export default function collectRouterVrrp(metric, options) {
  return collectVrrp(metric, options);
}
