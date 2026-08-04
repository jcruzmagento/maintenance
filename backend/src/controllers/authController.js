import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: "Nombre, correo y contraseña son obligatorios." });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres." });
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "Ya existe una cuenta con ese correo electrónico." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userCount = await prisma.user.count();
        const role = userCount === 0 ? "admin" : "user";

        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword, role },
        });

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.status(201).json({
            message: "Usuario creado exitosamente.",
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ error: "Ocurrió un error al crear el usuario." });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Correo y contraseña son obligatorios." });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: "Correo o contraseña incorrectos." });
        }

        if (!user.active) {
            return res.status(401).json({ error: "La cuenta está desactivada. Contacta al administrador." });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: "Correo o contraseña incorrectos." });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.json({
            message: "Sesión iniciada correctamente.",
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Ocurrió un error al iniciar sesión." });
    }
};
