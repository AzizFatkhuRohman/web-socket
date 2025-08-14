const WebSocket = require("ws");
const wss = new WebSocket.Server({ host: "192.168.120.159", port: 8080 });
const clients = new Set();
wss.on("connection", (ws) => {
  console.log("A client connected");
  ws.channels = new Set();
  clients.add(ws);
  ws.on("message", (msg) => {
    let payload;
    try {
      payload = JSON.parse(msg);
    } catch {
      console.error("Invalid JSON:", msg);
      return;
    }
    const { action, channel, event, data } = payload;
    if (action === "subscribe") {
      ws.channels.add(channel);
      console.log(`Client subscribed to channel: ${channel}`);
    } else if (action === "unsubscribe") {
      ws.channels.delete(channel);
      console.log(`Client unsubscribed from channel: ${channel}`);
    } else if (action === "trigger") {
      clients.forEach((client) => {
        if (
          client.readyState === WebSocket.OPEN &&
          client.channels.has(channel)
        ) {
          client.send(JSON.stringify({ channel, event, data }));
        }
      });
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
    console.log("Client disconnected");
  });
});
