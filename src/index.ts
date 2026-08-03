import { app } from "./app";
import { ENV } from "./config";
import { InjectDDL } from "./database";
import http from "http";
import { initWebSocket } from "./socket";

async function main() {
  try {
    await InjectDDL();
    console.log("[Database] DDL validation completed successfully.");

    const server = http.createServer(app);

    initWebSocket(server);

    server.listen(ENV.PORT, () => {
      console.log(`[Server] listening at PORT: ${ENV.PORT}`);
    });
  } catch (error) {
    console.error("[Server] Critical bootstrap failure:", error);
    process.exit(1);
  }
}

main();