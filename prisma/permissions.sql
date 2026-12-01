CREATE TABLE IF NOT EXISTS `permissions` (
  `entraGroupId` VARCHAR(36) NOT NULL,
  PRIMARY KEY (`entraGroupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `permission_functions` (
  `entraGroupId` VARCHAR(36) NOT NULL,
  `module` ENUM('PROVISIONEN', 'ADMINISTRATION') NOT NULL,
  PRIMARY KEY (`entraGroupId`, `module`),
  CONSTRAINT `permission_functions_entraGroupId_fkey`
    FOREIGN KEY (`entraGroupId`) REFERENCES `permissions` (`entraGroupId`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Startberechtigung: Gruppe Azure_SharePoint_SE_Mitglieder erhält alle Funktionen.
INSERT IGNORE INTO `permissions` (`entraGroupId`) VALUES ('2a42b4bf-9eb0-4e6a-8b85-0c91f9aa8d73');

INSERT IGNORE INTO `permission_functions` (`entraGroupId`, `module`) VALUES
  ('2a42b4bf-9eb0-4e6a-8b85-0c91f9aa8d73', 'PROVISIONEN'),
  ('2a42b4bf-9eb0-4e6a-8b85-0c91f9aa8d73', 'ADMINISTRATION');
