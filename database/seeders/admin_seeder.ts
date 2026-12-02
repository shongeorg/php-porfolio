import { BaseSeeder } from "@adonisjs/lucid/seeders";
import Admin from "#models/admin";
import env from "#start/env";

export default class AdminSeeder extends BaseSeeder {
  async run() {
    const username = env.get("ADMIN_USERNAME");
    const password = env.get("ADMIN_PASSWORD")?.release();

    if (!username || !password) {
      throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD must be set");
    }

    const admin = await Admin.findBy("username", username);

    if (admin) {
      admin.passwordHash = password;
      await admin.save();
    } else {
      await Admin.create({ username, passwordHash: password });
    }

    await Admin.verifyCredentials(username, password);
  }
}
