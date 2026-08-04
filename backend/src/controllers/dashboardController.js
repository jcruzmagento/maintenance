import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const hoy = () => new Date();
const en30Dias = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d;
};

export const getDashboardStats = async (req, res) => {
    try {
        const whereVehicle = req.user.role === "admin" ? {} : { userId: req.user.id };
        const whereMaintenance = req.user.role === "admin" ? {} : { vehicle: { userId: req.user.id } };

        const now = hoy();
        const soon = en30Dias();
        const inicioMes = new Date(now.getFullYear(), now.getMonth(), 1);
        const inicioAnio = new Date(now.getFullYear(), 0, 1);

        // Vehículos
        const [totalVehiculos, vehiculosActivos, vehiculosEnMantenimiento] = await Promise.all([
            prisma.vehicle.count({ where: whereVehicle }),
            prisma.vehicle.count({ where: { ...whereVehicle, status: "ACTIVO" } }),
            prisma.vehicle.count({ where: { ...whereVehicle, status: "EN_MANTENIMIENTO" } }),
        ]);

        // Seguros
        const vehiculosConSeguro = await prisma.vehicle.findMany({
            where: { ...whereVehicle, hasInsurance: true },
            select: { id: true, brand: true, model: true, plate: true, insuranceEndDate: true, insuranceCompany: true },
        });

        const segurosVencidos = vehiculosConSeguro.filter(
            v => v.insuranceEndDate && new Date(v.insuranceEndDate) < now
        );
        const segurosProximos = vehiculosConSeguro.filter(
            v => v.insuranceEndDate && new Date(v.insuranceEndDate) >= now && new Date(v.insuranceEndDate) <= soon
        );

        // Mantenimientos
        const [totalMantenimientos, mantenimientosRecientes] = await Promise.all([
            prisma.maintenance.count({ where: whereMaintenance }),
            prisma.maintenance.findMany({
                where: whereMaintenance,
                include: { vehicle: { select: { id: true, brand: true, model: true, plate: true } } },
                orderBy: { date: "desc" },
                take: 5,
            }),
        ]);

        // Próximos mantenimientos por fecha
        const proximosMantenimientoPorFecha = await prisma.maintenance.findMany({
            where: {
                ...whereMaintenance,
                nextMaintenanceDate: { gte: now, lte: soon },
            },
            include: { vehicle: { select: { id: true, brand: true, model: true, plate: true, mileage: true } } },
            orderBy: { nextMaintenanceDate: "asc" },
            take: 10,
        });

        // Mantenimientos vencidos por fecha
        const mantenimientosVencidosPorFecha = await prisma.maintenance.findMany({
            where: {
                ...whereMaintenance,
                nextMaintenanceDate: { lt: now },
            },
            include: { vehicle: { select: { id: true, brand: true, model: true, plate: true } } },
            orderBy: { nextMaintenanceDate: "asc" },
            take: 10,
        });

        // Gastos
        const gastosMes = await prisma.maintenance.aggregate({
            where: { ...whereMaintenance, date: { gte: inicioMes } },
            _sum: { cost: true },
        });

        const gastosAnio = await prisma.maintenance.aggregate({
            where: { ...whereMaintenance, date: { gte: inicioAnio } },
            _sum: { cost: true },
        });

        res.json({
            vehiculos: {
                total: totalVehiculos,
                activos: vehiculosActivos,
                enMantenimiento: vehiculosEnMantenimiento,
            },
            seguros: {
                vencidos: segurosVencidos.length,
                proximos: segurosProximos.length,
                listaVencidos: segurosVencidos,
                listaProximos: segurosProximos,
            },
            mantenimientos: {
                total: totalMantenimientos,
                proximosPorFecha: proximosMantenimientoPorFecha.length,
                vencidosPorFecha: mantenimientosVencidosPorFecha.length,
                listaProximos: proximosMantenimientoPorFecha,
                listaVencidos: mantenimientosVencidosPorFecha,
                recientes: mantenimientosRecientes,
            },
            gastos: {
                mes: gastosMes._sum.cost || 0,
                anio: gastosAnio._sum.cost || 0,
            },
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({ error: "Error al obtener las estadísticas del panel." });
    }
};
