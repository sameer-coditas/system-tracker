import "reflect-metadata";
import { createApp } from "./app";
import { createDataSource } from "./config/data-source";
import { loadConfig } from "./config/env";

async function main() {
  const config = loadConfig();
  const dataSource = createDataSource(config);
  await dataSource.initialize();
  await dataSource.runMigrations();
  const { app } = await createApp({ config, dataSource });
  app.listen(config.port, () => console.log(`System Tracker API listening on :${config.port}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
