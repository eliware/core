export default function isCoreRestart(action, serviceUnit) {
  return action.operation === "restart" && Boolean(serviceUnit) && action.unit === serviceUnit;
}
