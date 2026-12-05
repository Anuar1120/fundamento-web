-- Esquema de la API REST de proyectos.
-- La aplicación usa por defecto la base "proyecto" (singular), tal como
-- indica DB_NAME en el archivo .env.
--
-- Ejecutar desde la carpeta backend_inicial:
--   mysql -u root -p < database/schema.sql
--
-- Si prefieres usar otra base, cambia el nombre en CREATE DATABASE/USE
-- y actualiza DB_NAME en .env antes de arrancar la API.

CREATE DATABASE IF NOT EXISTS `proyecto`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `proyecto`;

-- Tabla requerida por src/repositories/ciudades.repository.js:
-- columnas id, ciudad y pais.
CREATE TABLE IF NOT EXISTS `ciudades` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `ciudad` VARCHAR(80) NOT NULL,
  `pais` VARCHAR(80) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `clientes` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `ciudad_id` INT(11) NOT NULL,
  `nombre` VARCHAR(80) NOT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `segmento` ENUM('persona', 'empresa') NOT NULL DEFAULT 'persona',
  PRIMARY KEY (`id`),
  KEY `fk_clientes_ciudad` (`ciudad_id`),
  CONSTRAINT `fk_clientes_ciudad`
    FOREIGN KEY (`ciudad_id`) REFERENCES `ciudades` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `oficinas` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(80) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `proyectos` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` INT(11) NOT NULL,
  `oficina_id` INT(11) NOT NULL,
  `Proyecto` VARCHAR(80) NOT NULL,
  `FechaInicioProyecto` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `FechaFinProyecto` DATE DEFAULT NULL,
  `CostoProyecto` DECIMAL(10, 2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_proyectos_cliente` (`cliente_id`),
  KEY `fk_proyectos_oficina` (`oficina_id`),
  CONSTRAINT `fk_proyectos_cliente`
    FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT `fk_proyectos_oficina`
    FOREIGN KEY (`oficina_id`) REFERENCES `oficinas` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
