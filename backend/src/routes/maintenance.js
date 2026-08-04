import express from "express";
import {
    getAllMaintenance,
    getMaintenanceByVehicle,
    createMaintenance,
    updateMaintenance,
    deleteMaintenance,
} from "../controllers/maintenanceController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

router.get("/", getAllMaintenance);
router.get("/vehicle/:id", getMaintenanceByVehicle);
router.post("/", createMaintenance);
router.put("/:id", updateMaintenance);
router.delete("/:id", deleteMaintenance);

export default router;
