import { initDb } from "./db/seed";
import { adminCount } from "./models/admin";
import { projectStats } from "./models/project";

await initDb();
const stats = projectStats();
console.log(`База готова: ${adminCount()} адмін(ів), ${stats.total} проєкт(ів).`);
