const PENDING_TTL_MS = 5 * 60 * 1000;
const MAX_PENDING_PER_USER = 20;

const clients = new Map();
const pendingNotifications = new Map();

const formatSseMessage = (event, data) =>
  `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

const addClient = (userId, res) => {
  const key = String(userId);
  if (!clients.has(key)) {
    clients.set(key, new Set());
  }
  clients.get(key).add(res);

  const queued = pendingNotifications.get(key);
  if (queued && queued.length > 0) {
    const now = Date.now();
    for (const item of queued) {
      if (item.expiresAt > now) {
        res.write(formatSseMessage(item.event, item.data));
      }
    }
    pendingNotifications.delete(key);
  }
};

const removeClient = (userId, res) => {
  const key = String(userId);
  const userClients = clients.get(key);
  if (!userClients) return;
  userClients.delete(res);
  if (userClients.size === 0) {
    clients.delete(key);
  }
};

const notifyUser = (userId, event, data) => {
  if (!userId) return;
  const key = String(userId);
  const userClients = clients.get(key);

  if (userClients && userClients.size > 0) {
    const payload = formatSseMessage(event, data);
    for (const res of userClients) {
      try {
        res.write(payload);
      } catch (err) {
        console.warn(`[Notification] Failed writing to SSE client for userId=${key}:`, err.message);
        removeClient(key, res);
      }
    }
    return;
  }

  const now = Date.now();
  const existing = (pendingNotifications.get(key) || []).filter(
    (item) => item.expiresAt > now
  );
  existing.push({
    event,
    data,
    expiresAt: now + PENDING_TTL_MS,
  });
  if (existing.length > MAX_PENDING_PER_USER) {
    existing.splice(0, existing.length - MAX_PENDING_PER_USER);
  }
  pendingNotifications.set(key, existing);
};

module.exports = {
  formatSseMessage,
  addClient,
  removeClient,
  notifyUser,
};
