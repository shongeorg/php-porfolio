import { initDb } from "./db";
import { projectStats } from "./models/project";
import { adminCount } from "./models/admin";

await initDb();
const stats = projectStats();
console.log(`База готова: ${adminCount()} адмін(ів), ${stats.total} проєкт(ів).`);
