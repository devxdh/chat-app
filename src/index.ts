import { app } from "./app";
import { ENV } from "./config";
import { InjectDDL } from "./database";

async function main() {
  try {
    await InjectDDL();
    console.log("[Database] DDL validation completed successfully.");

    app.listen(ENV.PORT, () => {
      console.log(`[Server] listening at PORT: ${ENV.PORT}`);
    });
  } catch (error) {
    console.error("[Server] Critical bootstrap failure:", error);
    process.exit(1);
  }
}

main();