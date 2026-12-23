/**
 * Subscribe to real-time order payment notifications via Server-Sent Events (SSE).
 */
export async function subscribeToPaymentNotifications({
  url,
  token,
  orderId,
  onPaymentCompleted,
  onError,
  signal,
}) {
  if (!url || !token) return;

  const query = orderId ? `?orderId=${encodeURIComponent(orderId)}` : "";
  try {
    const response = await fetch(`${url}/api/order/notifications${query}`, {
      method: "GET",
      headers: { token },
      signal,
    });

    if (!response.ok || !response.body) {
      throw new Error(`Notification stream failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || "";

      for (const block of blocks) {
        if (!block || block.startsWith(":")) continue;

        let eventName = "message";
        const dataLines = [];
        for (const line of block.split(/\r?\n/)) {
          if (line.startsWith("event:")) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trim());
          }
        }

        if (dataLines.length === 0) continue;
        try {
          const parsed = JSON.parse(dataLines.join("\n"));
          if (
            eventName === "payment_completed" ||
            eventName === "admin_payment_confirmed" ||
            parsed?.type === "PAYMENT_COMPLETED"
          ) {
            onPaymentCompleted?.(parsed);
          }
        } catch {
          // Ignore malformed non-JSON SSE payloads
        }
      }
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    onError?.(error);
  }
}
