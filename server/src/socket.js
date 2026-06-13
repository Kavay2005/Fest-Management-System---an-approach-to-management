let ioRef = null;

export function initSocket(io) {
  ioRef = io;
  io.on("connection", (socket) => {
    socket.on("join:event", (eventId) => {
      socket.join(`event:${eventId}`);
    });
  });
}

export function emitEventUpdate(eventId, payload) {
  if (!ioRef) return;
  ioRef.to(`event:${eventId}`).emit("event:update", payload);
}

