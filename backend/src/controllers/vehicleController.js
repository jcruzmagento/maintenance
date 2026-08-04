import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Calcula el estado del seguro
function calcularEstadoSeguro(vehicle) {
    if (!vehicle.hasInsurance || !vehicle.insuranceEndDate) return "SIN_SEGURO";
    const hoy = new Date();
    const fin = new Date(vehicle.insuranceEndDate);
    const diffMs = fin - hoy;
    const diffDias = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (diffDias < 0) return "VENCIDO";
    if (diffDias <= 30) return "PROXIMO_A_VENCER";
    return "VIGENTE";
}

export const getAllVehicles = async (req, res) => {
    try {
        const whereClause = req.user.role === "admin" ? {} : { userId: req.user.id };

        const vehicles = await prisma.vehicle.findMany({
            where: whereClause,
            include: {
                user: { select: { id: true, name: true, email: true } },
                Maintenance: { orderBy: { date: "desc" }, take: 1 },
            },
            orderBy: { createdAt: "desc" },
        });

        const vehiclesConEstado = vehicles.map(v => ({
            ...v,
            insuranceStatus: calcularEstadoSeguro(v),
        }));

        res.json(vehiclesConEstado);
    } catch (error) {
        console.error("Get vehicles error:", error);
        res.status(500).json({ error: "Error al obtener los vehículos." });
    }
};

export const getVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const vehicle = await prisma.vehicle.findUnique({
            where: { id: parseInt(id) },
            include: {
                user: { select: { id: true, name: true, email: true } },
                Maintenance: { orderBy: { date: "desc" } },
            },
        });

        if (!vehicle) {
            return res.status(404).json({ error: "Vehículo no encontrado." });
        }

        if (req.user.role !== "admin" && vehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para ver este vehículo." });
        }

        res.json({ ...vehicle, insuranceStatus: calcularEstadoSeguro(vehicle) });
    } catch (error) {
        console.error("Get vehicle error:", error);
        res.status(500).json({ error: "Error al obtener el vehículo." });
    }
};

export const createVehicle = async (req, res) => {
    try {
        const {
            brand, model, year, mileage, plate, photo,
            internalNumber, vin, fuelType, color, status, notes,
            hasInsurance, insuranceCompany, policyNumber, coverageType,
            insuranceStartDate, insuranceEndDate, insuranceCost,
            insuranceContactName, insuranceContactPhone, insuranceNotes,
        } = req.body;

        if (!brand || !model || !year || mileage === undefined || mileage === "" || !plate) {
            return res.status(400).json({ error: "Marca, modelo, año, kilometraje y placa son obligatorios." });
        }

        const parsedYear = parseInt(year);
        const currentYear = new Date().getFullYear();
        if (isNaN(parsedYear) || parsedYear < 1900 || parsedYear > currentYear + 1) {
            return res.status(400).json({ error: `El año debe estar entre 1900 y ${currentYear + 1}.` });
        }

        const parsedMileage = parseInt(mileage);
        if (isNaN(parsedMileage) || parsedMileage < 0) {
            return res.status(400).json({ error: "El kilometraje debe ser mayor o igual a cero." });
        }

        const plateNorm = plate.toUpperCase().trim();

        const vehicle = await prisma.vehicle.create({
            data: {
                brand: brand.trim(),
                model: model.trim(),
                year: parsedYear,
                mileage: parsedMileage,
                plate: plateNorm,
                photo: photo || null,
                userId: req.user.id,
                internalNumber: internalNumber || null,
                vin: vin || null,
                fuelType: fuelType || null,
                color: color || null,
                status: status || "ACTIVO",
                notes: notes || null,
                hasInsurance: hasInsurance === true || hasInsurance === "true",
                insuranceCompany: insuranceCompany || null,
                policyNumber: policyNumber || null,
                coverageType: coverageType || null,
                insuranceStartDate: insuranceStartDate ? new Date(insuranceStartDate) : null,
                insuranceEndDate: insuranceEndDate ? new Date(insuranceEndDate) : null,
                insuranceCost: insuranceCost ? parseFloat(insuranceCost) : null,
                insuranceContactName: insuranceContactName || null,
                insuranceContactPhone: insuranceContactPhone || null,
                insuranceNotes: insuranceNotes || null,
            },
            include: { user: { select: { id: true, name: true, email: true } } },
        });

        res.status(201).json({ ...vehicle, insuranceStatus: calcularEstadoSeguro(vehicle) });
    } catch (error) {
        console.error("Create vehicle error:", error);
        if (error.code === "P2002") {
            const field = error.meta?.target?.includes("plate") ? "placa" : "VIN";
            res.status(400).json({ error: `Ya existe un vehículo con esa ${field}.` });
        } else {
            res.status(500).json({ error: "Error al crear el vehículo." });
        }
    }
};

export const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const vehicleId = parseInt(id);

        const existingVehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
        if (!existingVehicle) {
            return res.status(404).json({ error: "Vehículo no encontrado." });
        }

        if (req.user.role !== "admin" && existingVehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para editar este vehículo." });
        }

        const {
            brand, model, year, mileage, plate, photo,
            internalNumber, vin, fuelType, color, status, notes,
            hasInsurance, insuranceCompany, policyNumber, coverageType,
            insuranceStartDate, insuranceEndDate, insuranceCost,
            insuranceContactName, insuranceContactPhone, insuranceNotes,
        } = req.body;

        const data = {};
        if (brand !== undefined) data.brand = brand.trim();
        if (model !== undefined) data.model = model.trim();
        if (year !== undefined) data.year = parseInt(year);
        if (mileage !== undefined) data.mileage = parseInt(mileage);
        if (plate !== undefined) data.plate = plate.toUpperCase().trim();
        if (photo !== undefined) data.photo = photo || null;
        if (internalNumber !== undefined) data.internalNumber = internalNumber || null;
        if (vin !== undefined) data.vin = vin || null;
        if (fuelType !== undefined) data.fuelType = fuelType || null;
        if (color !== undefined) data.color = color || null;
        if (status !== undefined) data.status = status;
        if (notes !== undefined) data.notes = notes || null;
        if (hasInsurance !== undefined) data.hasInsurance = hasInsurance === true || hasInsurance === "true";
        if (insuranceCompany !== undefined) data.insuranceCompany = insuranceCompany || null;
        if (policyNumber !== undefined) data.policyNumber = policyNumber || null;
        if (coverageType !== undefined) data.coverageType = coverageType || null;
        if (insuranceStartDate !== undefined) data.insuranceStartDate = insuranceStartDate ? new Date(insuranceStartDate) : null;
        if (insuranceEndDate !== undefined) data.insuranceEndDate = insuranceEndDate ? new Date(insuranceEndDate) : null;
        if (insuranceCost !== undefined) data.insuranceCost = insuranceCost ? parseFloat(insuranceCost) : null;
        if (insuranceContactName !== undefined) data.insuranceContactName = insuranceContactName || null;
        if (insuranceContactPhone !== undefined) data.insuranceContactPhone = insuranceContactPhone || null;
        if (insuranceNotes !== undefined) data.insuranceNotes = insuranceNotes || null;

        const vehicle = await prisma.vehicle.update({
            where: { id: vehicleId },
            data,
            include: { user: { select: { id: true, name: true, email: true } } },
        });

        res.json({ ...vehicle, insuranceStatus: calcularEstadoSeguro(vehicle) });
    } catch (error) {
        console.error("Update vehicle error:", error);
        if (error.code === "P2002") {
            const field = error.meta?.target?.includes("plate") ? "placa" : "VIN";
            res.status(400).json({ error: `Ya existe un vehículo con esa ${field}.` });
        } else {
            res.status(500).json({ error: "Error al actualizar el vehículo." });
        }
    }
};

export const deleteVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const vehicleId = parseInt(id);

        const existingVehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
        if (!existingVehicle) {
            return res.status(404).json({ error: "Vehículo no encontrado." });
        }

        if (req.user.role !== "admin" && existingVehicle.userId !== req.user.id) {
            return res.status(403).json({ error: "No tienes permiso para eliminar este vehículo." });
        }

        await prisma.vehicle.delete({ where: { id: vehicleId } });
        res.json({ message: "Vehículo eliminado correctamente." });
    } catch (error) {
        console.error("Delete vehicle error:", error);
        res.status(500).json({ error: "Error al eliminar el vehículo." });
    }
};
