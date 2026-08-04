-- Baseline migration: estado actual de la base de datos
-- Tablas creadas manualmente antes de usar Prisma Migrate

CREATE TABLE IF NOT EXISTS `User` (
    `id` INT AUTO_INCREMENT NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'user',
    `active` BOOLEAN NOT NULL DEFAULT TRUE,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`),
    UNIQUE KEY `User_email_key` (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Vehicle` (
    `id` INT AUTO_INCREMENT NOT NULL,
    `brand` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `year` INT NOT NULL,
    `mileage` INT NOT NULL,
    `plate` VARCHAR(191) NOT NULL,
    `photo` VARCHAR(191) NULL,
    `userId` INT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`),
    UNIQUE KEY `Vehicle_plate_key` (`plate`),
    KEY `Vehicle_userId_fkey` (`userId`),
    CONSTRAINT `Vehicle_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Maintenance` (
    `id` INT AUTO_INCREMENT NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `mileage` INT NOT NULL,
    `cost` DOUBLE NULL,
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `vehicleId` INT NOT NULL,
    PRIMARY KEY (`id`),
    KEY `Maintenance_vehicleId_fkey` (`vehicleId`),
    CONSTRAINT `Maintenance_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
