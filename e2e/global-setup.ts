import { resetDb } from "./db";

// The backend web server has already run its migrations on boot; load the fixtures.
export default async function globalSetup() {
  await resetDb();
}
