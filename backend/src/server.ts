import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

async function startServer() {
  try {
    await prisma.$connect();

    console.log("✅ Database connected.");

    app.listen(env.PORT, () => {
      console.log(
        `🚀 Adama City API running on http://localhost:${env.PORT}`
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server.");
    console.error(error);

    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();