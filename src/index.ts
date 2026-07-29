import { app } from "./app";
import { InjectDDL } from "./database";

const PORT = process.env.PORT;

async function main() {
  try {
    await InjectDDL();
    console.log("[Database] DDL validation completed successfully.");

    app.listen(PORT, () => {
      console.log(`[Server] listening at PORT: ${PORT}`);
    });
  } catch (error) {
    console.error("[Server] Critical bootstrap failure:", error);
    process.exit(1);
  }
}

main();