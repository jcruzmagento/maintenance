-- Migración: Agregar campos de seguro vehicular y mantenimiento extendido
-- Fecha: 2026-08-03
-- SOLO agrega columnas con valores por defecto/null. No elimina datos.

-- AlterTable Maintenance: nuevos campos opcionales
ALTER TABLE `Maintenance` 
    ADD COLUMN `category` VARCHAR(191) NULL,
    ADD COLUMN `description` TEXT NULL,
    ADD COLUMN `invoiceNumber` VARCHAR(191) NULL,
    ADD COLUMN `maintenanceStatus` VARCHAR(191) NOT NULL DEFAULT 'COMPLETADO',
    ADD COLUMN `nextMaintenanceDate` DATETIME(3) NULL,
    ADD COLUMN `nextMaintenanceMileage` INTEGER NULL,
    ADD COLUMN `observations` TEXT NULL,
    ADD COLUMN `parts` TEXT NULL,
    ADD COLUMN `workshop` VARCHAR(191) NULL;

-- AlterTable Vehicle: nuevos campos opcionales + seguro
ALTER TABLE `Vehicle` 
    ADD COLUMN `color` VARCHAR(191) NULL,
    ADD COLUMN `coverageType` VARCHAR(191) NULL,
    ADD COLUMN `fuelType` VARCHAR(191) NULL,
    ADD COLUMN `hasInsurance` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `insuranceCompany` VARCHAR(191) NULL,
    ADD COLUMN `insuranceContactName` VARCHAR(191) NULL,
    ADD COLUMN `insuranceContactPhone` VARCHAR(191) NULL,
    ADD COLUMN `insuranceCost` DECIMAL(10, 2) NULL,
    ADD COLUMN `insuranceEndDate` DATETIME(3) NULL,
    ADD COLUMN `insuranceNotes` TEXT NULL,
    ADD COLUMN `insuranceStartDate` DATETIME(3) NULL,
    ADD COLUMN `internalNumber` VARCHAR(191) NULL,
    ADD COLUMN `notes` TEXT NULL,
    ADD COLUMN `policyNumber` VARCHAR(191) NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVO',
    ADD COLUMN `vin` VARCHAR(191) NULL;

-- CreateIndex: VIN único (solo si tiene valor)
CREATE UNIQUE INDEX `Vehicle_vin_key` ON `Vehicle`(`vin`);
