export default function createDeliveryTracker(maximumRememberedDeliveries = 1000) {
  const deliveries = new Map();

  function remember(delivery, status) {
    deliveries.set(delivery, status);
    while (deliveries.size > maximumRememberedDeliveries) {
      deliveries.delete(deliveries.keys().next().value);
    }
  }

  return {
    isAccepted: (delivery) => deliveries.get(delivery) === "accepted",
    remember,
  };
}
