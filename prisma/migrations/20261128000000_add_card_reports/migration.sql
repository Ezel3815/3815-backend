-- Student notes about a flashcard ("report this card"). Shown in the dashboard
-- so the team can fix the card later. No foreign keys on purpose: a report must
-- survive even if the card is edited, moved or deleted (we keep a snapshot).
CREATE TABLE IF NOT EXISTS `CardReport` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `card_id` INTEGER NOT NULL,
    `deck_id` INTEGER NULL,
    `note` TEXT NOT NULL,
    `card_snapshot` JSON NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CardReport_status_created_at_idx`(`status`, `created_at`),
    INDEX `CardReport_card_id_idx`(`card_id`),
    INDEX `CardReport_user_id_created_at_idx`(`user_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
