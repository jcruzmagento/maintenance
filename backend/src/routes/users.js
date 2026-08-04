import express from "express";
import {
    getAllUsers,
    getUser,
    createUser,
    updateUser,
    updatePassword,
    deleteUser
} from "../controllers/userController.js";
import { authenticateToken } from "../middleware/auth.js";
import { checkAdmin } from "../middleware/checkAdmin.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas solo para admin
router.get("/", checkAdmin, getAllUsers);
router.post("/", checkAdmin, createUser);
router.delete("/:id", checkAdmin, deleteUser);

// Rutas para usuario propio o admin
router.get("/:id", getUser);
router.put("/:id", updateUser);
router.put("/:id/password", updatePassword);

export default router;
