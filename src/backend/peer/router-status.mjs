import createRouterStatus from "../router-status.mjs";

export default function createPeerRouterStatus({ getPeer, ...options }) {
  const getRouterStatus = createRouterStatus(options);
  return () => getRouterStatus(getPeer());
}
