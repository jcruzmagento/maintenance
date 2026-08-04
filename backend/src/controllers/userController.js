import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true, name: true, email: true, role: true,
                active: true, createdAt: true,
                _count: { select: { vehicles: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json(users);
    } catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({ error: "Error al obtener los usuarios." });
    }
};

export const getUser = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);

        if (req.user.id !== userId && req.user.role !== "admin") {
            return res.status(403).json({ error: "No tienes permiso para ver este usuario." });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true, name: true, email: true, role: true,
                active: true, createdAt: true,
                vehicles: { select: { id: true, brand: true, model: true, year: true, plate: true } },
            },
        });

        if (!user) return res.status(404).json({ error: "Usuario no encontrado." });
        res.json(user);
    } catch (error) {
        console.error("Get user error:", error);
        res.status(500).json({ error: "Error al obtener el usuario." });
    }
};

export const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: "Nombre, correo y contraseña son obligatorios." });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres." });
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "Ya existe un usuario con ese correo electrónico." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword, role: role || "user" },
            select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
        });

        res.status(201).json(user);
    } catch (error) {
        console.error("Create user error:", error);
        res.status(500).json({ error: "Error al crear el usuario." });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);
        const { name, email, role, active } = req.body;

        if (req.user.id !== userId && req.user.role !== "admin") {
            return res.status(403).json({ error: "No tienes permiso para actualizar este usuario." });
        }

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;

        if (req.user.role === "admin") {
            if (role !== undefined) updateData.role = role;
            if (active !== undefined) updateData.active = active;
        }

        const user = await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
        });

        res.json(user);
    } catch (error) {
        console.error("Update user error:", error);
        if (error.code === "P2025") {
            res.status(404).json({ error: "Usuario no encontrado." });
        } else if (error.code === "P2002") {
            res.status(400).json({ error: "Ese correo electrónico ya está en uso." });
        } else {
            res.status(500).json({ error: "Error al actualizar el usuario." });
        }
    }
};

export const updatePassword = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);
        const { currentPassword, newPassword } = req.body;

        if (req.user.id !== userId) {
            return res.status(403).json({ error: "No tienes permiso para cambiar esta contraseña." });
        }

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: "La contraseña actual y la nueva son obligatorias." });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ error: "La nueva contraseña debe tener al menos 8 caracteres." });
        }

        const hasLetters = /[a-zA-Z]/.test(newPassword);
        const hasNumbers = /[0-9]/.test(newPassword);
        if (!hasLetters || !hasNumbers) {
            return res.status(400).json({ error: "La contraseña debe contener al menos una letra y un número." });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: "Usuario no encontrado." });

        const validPassword = await bcrypt.compare(currentPassword, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: "La contraseña actual es incorrecta." });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({ where: { id: userId }, data: { password: hashedPassword } });

        res.json({ message: "Contraseña actualizada correctamente." });
    } catch (error) {
        console.error("Update password error:", error);
        res.status(500).json({ error: "Error al actualizar la contraseña." });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id);

        const user = await prisma.user.update({
            where: { id: userId },
            data: { active: false },
            select: { id: true, name: true, email: true, active: true },
        });

        res.json({ message: "Usuario desactivado correctamente.", user });
    } catch (error) {
        console.error("Delete user error:", error);
        if (error.code === "P2025") {
            res.status(404).json({ error: "Usuario no encontrado." });
        } else {
            res.status(500).json({ error: "Error al desactivar el usuario." });
        }
    }
};
