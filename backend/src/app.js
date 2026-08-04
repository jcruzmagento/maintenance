import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import vehicleRoutes from "./routes/vehicles.js";
import maintenanceRoutes from "./routes/maintenance.js";
import userRoutes from "./routes/users.js";
import dashboardRoutes from "./routes/dashboard.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Gestión de Flotilla API",
        version: "2.0.0",
        endpoints: {
            auth: "/api/auth (POST /register, POST /login)",
            vehicles: "/api/vehicles (GET, POST, PUT/:id, DELETE/:id)",
            maintenance: "/api/maintenance (GET, POST, PUT/:id, DELETE/:id, GET /vehicle/:id)",
            users: "/api/users (GET, POST, PUT/:id, DELETE/:id) - Solo administradores",
            dashboard: "/api/dashboard/stats - Estadísticas generales",
        },
    });
});

export default app;
