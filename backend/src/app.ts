import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import caseRoutes from "./routes/case.routes";
import kebeleRoutes from "./routes/kebele.routes";
import serviceCategoryRoutes from "./routes/service-category.routes";
import subCityRoutes from "./routes/subcity.routes";
import notificationRoutes from "./routes/notification.routes";
const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Adama City Digital Platform API is running.",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/kebeles", kebeleRoutes);
app.use(
  "/api/service-categories",
  serviceCategoryRoutes
);
app.use("/api/subcities", subCityRoutes);
app.use("/api/notifications", notificationRoutes);
export default app;