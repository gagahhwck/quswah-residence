CREATE TABLE `ProfilSitus` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `nama` VARCHAR(191) NOT NULL DEFAULT 'Portal Warga',
    `deskripsi` VARCHAR(191) NOT NULL DEFAULT 'Informasi dan kegiatan warga',
    `logoUrl` VARCHAR(2048) NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
