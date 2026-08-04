import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getAllMaintenance = async (req, res) => {
    try {
        const whereClause = req.user.role === "admin"
            ? {}
            : { vehicle: { userId: req.user.id } };

        const { vehicleId, category, status, dateFrom, dateTo } = req.query;

        if (vehicleId) whereClause.vehicleId = parseInt(vehicleId);
        if (category) whereClause.category = category;
        if (status) whereClause.maintenanceStatus = status;
        if (dateFrom || dateTo) {
            whereClause.date = {};
            if (dateFrom) whereClause.date.gte = new Date(dateFrom);
            if (dateTo) whereClause.date.lte = new Date(dateTo + "T23:59:59");
        }

        const maintenance = await prisma.maintenance.findMany({
            where: whereClause,
            include: {
                vehicle: {
                    include: {
                        user: { select: { id: true, name: true, email: true } },
                    },
                },
            },
            orderBy: { date: "desc" },
        });
        res.json(maintenance);
    } catch (error) {
        console.error("Get maintenance error:", error);
        res.status(500).json({ error: "Error al obtener los registros de mantenimiento." });
    }
};

export const getMaintenanceByVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const vehicleId = parseInt(id);

        const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
        if (!vehicle) return res.status(404).json({ error: "Vehículo no encontrado." });

        if (req.user.role !== "admin" && vehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para ver estos mantenimientos." });
        }

        const maintenance = await prisma.maintenance.findMany({
            where: { vehicleId },
            include: {
                vehicle: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
            },
            orderBy: { date: "desc" },
        });
        res.json(maintenance);
    } catch (error) {
        console.error("Get maintenance by vehicle error:", error);
        res.status(500).json({ error: "Error al obtener los mantenimientos del vehículo." });
    }
};

export const createMaintenance = async (req, res) => {
    try {
        const {
            type, mileage, cost, date, vehicleId,
            category, workshop, invoiceNumber, description, parts,
            nextMaintenanceDate, nextMaintenanceMileage, maintenanceStatus, observations,
        } = req.body;

        if (!type || mileage === undefined || mileage === "" || !vehicleId) {
            return res.status(400).json({ error: "Tipo, kilometraje y vehículo son obligatorios." });
        }

        const parsedMileage = parseInt(mileage);
        if (isNaN(parsedMileage) || parsedMileage < 0) {
            return res.status(400).json({ error: "El kilometraje debe ser mayor o igual a cero." });
        }

        const vehicle = await prisma.vehicle.findUnique({ where: { id: parseInt(vehicleId) } });
        if (!vehicle) return res.status(404).json({ error: "Vehículo no encontrado." });

        if (req.user.role !== "admin" && vehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para registrar mantenimientos en este vehículo." });
        }

        const maintenance = await prisma.maintenance.create({
            data: {
                type,
                mileage: parsedMileage,
                cost: cost ? parseFloat(cost) : null,
                date: date ? new Date(date) : new Date(),
                vehicleId: parseInt(vehicleId),
                category: category || null,
                workshop: workshop || null,
                invoiceNumber: invoiceNumber || null,
                description: description || null,
                parts: parts || null,
                nextMaintenanceDate: nextMaintenanceDate ? new Date(nextMaintenanceDate) : null,
                nextMaintenanceMileage: nextMaintenanceMileage ? parseInt(nextMaintenanceMileage) : null,
                maintenanceStatus: maintenanceStatus || "COMPLETADO",
                observations: observations || null,
            },
            include: {
                vehicle: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
            },
        });

        // Actualizar kilometraje del vehículo si el nuevo es mayor
        if (parsedMileage > vehicle.mileage) {
            await prisma.vehicle.update({
                where: { id: parseInt(vehicleId) },
                data: { mileage: parsedMileage },
            });
        }

        res.status(201).json(maintenance);
    } catch (error) {
        console.error("Create maintenance error:", error);
        res.status(500).json({ error: "Error al registrar el mantenimiento." });
    }
};

export const updateMaintenance = async (req, res) => {
    try {
        const { id } = req.params;
        const maintenanceId = parseInt(id);
        const {
            type, mileage, cost, date,
            category, workshop, invoiceNumber, description, parts,
            nextMaintenanceDate, nextMaintenanceMileage, maintenanceStatus, observations,
        } = req.body;

        const existingMaintenance = await prisma.maintenance.findUnique({
            where: { id: maintenanceId },
            include: { vehicle: true },
        });

        if (!existingMaintenance) {
            return res.status(404).json({ error: "Registro de mantenimiento no encontrado." });
        }

        if (req.user.role !== "admin" && existingMaintenance.vehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para editar este mantenimiento." });
        }

        const data = {};
        if (type !== undefined) data.type = type;
        if (mileage !== undefined) data.mileage = parseInt(mileage);
        if (cost !== undefined) data.cost = cost ? parseFloat(cost) : null;
        if (date !== undefined) data.date = new Date(date);
        if (category !== undefined) data.category = category || null;
        if (workshop !== undefined) data.workshop = workshop || null;
        if (invoiceNumber !== undefined) data.invoiceNumber = invoiceNumber || null;
        if (description !== undefined) data.description = description || null;
        if (parts !== undefined) data.parts = parts || null;
        if (nextMaintenanceDate !== undefined) data.nextMaintenanceDate = nextMaintenanceDate ? new Date(nextMaintenanceDate) : null;
        if (nextMaintenanceMileage !== undefined) data.nextMaintenanceMileage = nextMaintenanceMileage ? parseInt(nextMaintenanceMileage) : null;
        if (maintenanceStatus !== undefined) data.maintenanceStatus = maintenanceStatus;
        if (observations !== undefined) data.observations = observations || null;

        const maintenance = await prisma.maintenance.update({
            where: { id: maintenanceId },
            data,
            include: {
                vehicle: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
            },
        });

        res.json(maintenance);
    } catch (error) {
        console.error("Update maintenance error:", error);
        res.status(500).json({ error: "Error al actualizar el mantenimiento." });
    }
};

export const deleteMaintenance = async (req, res) => {
    try {
        const { id } = req.params;
        const maintenanceId = parseInt(id);

        const existingMaintenance = await prisma.maintenance.findUnique({
            where: { id: maintenanceId },
            include: { vehicle: true },
        });

        if (!existingMaintenance) {
            return res.status(404).json({ error: "Registro de mantenimiento no encontrado." });
        }

        if (req.user.role !== "admin" && existingMaintenance.vehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para eliminar este mantenimiento." });
        }

        await prisma.maintenance.delete({ where: { id: maintenanceId } });
        res.json({ message: "Mantenimiento eliminado correctamente." });
    } catch (error) {
        console.error("Delete maintenance error:", error);
        res.status(500).json({ error: "Error al eliminar el mantenimiento." });
    }
};
