-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: acadpulse
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `acadpulse`
--

/*!40000 DROP DATABASE IF EXISTS `acadpulse`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `acadpulse` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `acadpulse`;

--
-- Table structure for table `ciudades`
--

DROP TABLE IF EXISTS `ciudades`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ciudades` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ciudad` varchar(80) NOT NULL,
  `pais` varchar(80) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ciudades`
--

LOCK TABLES `ciudades` WRITE;
/*!40000 ALTER TABLE `ciudades` DISABLE KEYS */;
INSERT INTO `ciudades` VALUES (1,'Guayaquil','Ecuador'),(2,'Bogotá','Colombia'),(3,'Medellín','Colombia'),(4,'Cali','Colombia'),(5,'Quito','Ecuador'),(6,'Lima','Perú'),(7,'Santiago','Chile'),(8,'Buenos Aires','Argentina'),(9,'Madrid','España'),(10,'Ciudad de México','México'),(11,'Montevideo','Uruguay'),(12,'San José','Costa Rica'),(14,'Barcelona','España'),(15,'Valencia','España'),(16,'Sevilla','España'),(17,'Bilbao','España'),(18,'París','Francia'),(19,'Lyon','Francia'),(20,'Marsella','Francia'),(21,'Roma','Italia'),(22,'Milán','Italia'),(23,'Nápoles','Italia'),(24,'Berlín','Alemania'),(25,'Múnich','Alemania'),(26,'Hamburgo','Alemania'),(27,'Londres','Reino Unido'),(28,'Mánchester','Reino Unido'),(29,'Lisboa','Portugal'),(30,'Oporto','Portugal'),(31,'Ámsterdam','Países Bajos'),(32,'Bruselas','Bélgica'),(33,'Viena','Austria'),(34,'Zúrich','Suiza'),(35,'Ginebra','Suiza'),(36,'Praga','República Checa'),(37,'Varsovia','Polonia'),(38,'Atenas','Grecia'),(39,'Estocolmo','Suecia'),(40,'Oslo','Noruega'),(41,'Copenhague','Dinamarca'),(42,'Dublín','Irlanda'),(43,'Nueva York','Estados Unidos'),(44,'Los Ángeles','Estados Unidos'),(45,'Chicago','Estados Unidos'),(46,'Miami','Estados Unidos'),(47,'Toronto','Canadá'),(48,'Vancouver','Canadá'),(49,'Tokio','Japón'),(50,'Osaka','Japón'),(51,'Seúl','Corea del Sur'),(52,'Sídney','Australia'),(53,'cali','colombia'),(54,'Barranquilla','Colombia'),(55,'Cartagena','Colombia'),(56,'Bucaramanga','Colombia'),(57,'Cuenca','Ecuador'),(58,'Arequipa','Perú'),(59,'Cusco','Perú'),(60,'Valparaíso','Chile'),(61,'Concepción','Chile'),(62,'Córdoba','Argentina'),(63,'Rosario','Argentina'),(64,'Mendoza','Argentina'),(65,'Guadalajara','México'),(66,'Monterrey','México'),(67,'Cancún','México'),(68,'Panamá','Panamá'),(69,'Asunción','Paraguay'),(70,'La Paz','Bolivia'),(71,'Santa Cruz','Bolivia'),(72,'San Salvador','El Salvador'),(73,'Guatemala','Guatemala');
/*!40000 ALTER TABLE `ciudades` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `clientes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ciudad_id` int(11) NOT NULL,
  `nombre` varchar(80) NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `segmento` enum('persona','empresa') NOT NULL DEFAULT 'persona',
  PRIMARY KEY (`id`),
  KEY `fk_clientes_ciudad` (`ciudad_id`),
  CONSTRAINT `fk_clientes_ciudad` FOREIGN KEY (`ciudad_id`) REFERENCES `ciudades` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `materias`
--

DROP TABLE IF EXISTS `materias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `materias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) NOT NULL DEFAULT 1,
  `nombre` varchar(80) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `color` varchar(7) NOT NULL DEFAULT '#7C3AED',
  `creditos` int(11) NOT NULL DEFAULT 3,
  `activa` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `materias`
--

LOCK TABLES `materias` WRITE;
/*!40000 ALTER TABLE `materias` DISABLE KEYS */;
INSERT INTO `materias` VALUES (1,1,'Algoritmos','ALG-101','#63C66D',4,1),(2,1,'Inteligencia Artificial','IA-202','#74A7F7',3,1),(3,1,'Bases de Datos','BD-203','#A689F5',3,1),(4,1,'Desarrollo Web','WEB-204','#FFA33A',4,1),(5,1,'Matematicas Discretas','MAT-205','#F5629D',3,1);
/*!40000 ALTER TABLE `materias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oficinas`
--

DROP TABLE IF EXISTS `oficinas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `oficinas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oficinas`
--

LOCK TABLES `oficinas` WRITE;
/*!40000 ALTER TABLE `oficinas` DISABLE KEYS */;
/*!40000 ALTER TABLE `oficinas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyectos`
--

DROP TABLE IF EXISTS `proyectos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyectos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(11) NOT NULL,
  `oficina_id` int(11) NOT NULL,
  `Proyecto` varchar(80) NOT NULL,
  `FechaInicioProyecto` datetime NOT NULL DEFAULT current_timestamp(),
  `FechaFinProyecto` date DEFAULT NULL,
  `CostoProyecto` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_proyectos_cliente` (`cliente_id`),
  KEY `fk_proyectos_oficina` (`oficina_id`),
  CONSTRAINT `fk_proyectos_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_proyectos_oficina` FOREIGN KEY (`oficina_id`) REFERENCES `oficinas` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyectos`
--

LOCK TABLES `proyectos` WRITE;
/*!40000 ALTER TABLE `proyectos` DISABLE KEYS */;
/*!40000 ALTER TABLE `proyectos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tareas`
--

DROP TABLE IF EXISTS `tareas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tareas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `materia_id` int(11) NOT NULL,
  `titulo` varchar(120) NOT NULL,
  `descripcion` varchar(160) DEFAULT NULL,
  `fecha_entrega` date NOT NULL,
  `prioridad` enum('Alta','Media','Baja') NOT NULL DEFAULT 'Alta',
  `carga_estimada` decimal(4,1) DEFAULT NULL,
  `estado` enum('Pendiente','En progreso','Completada') NOT NULL DEFAULT 'Pendiente',
  PRIMARY KEY (`id`),
  KEY `fk_tareas_materia` (`materia_id`),
  CONSTRAINT `fk_tareas_materia` FOREIGN KEY (`materia_id`) REFERENCES `materias` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tareas`
--

LOCK TABLES `tareas` WRITE;
/*!40000 ALTER TABLE `tareas` DISABLE KEYS */;
INSERT INTO `tareas` VALUES (1,4,'Proyecto - Entrega 1','Desarrollo de módulo','2025-05-28','Alta',4.0,'Pendiente'),(2,2,'Ensayo: Inteligencia Artificial','Análisis de aplicaciones','2025-05-22','Alta',3.0,'Pendiente'),(3,3,'Laboratorio 4','Consultas SQL','2025-05-25','Media',2.0,'Pendiente'),(4,3,'Ejercicios - Normalización','Modelo relacional','2025-05-18','Media',2.0,'Pendiente'),(5,1,'Lectura: Algoritmos','Complejidad algorítmica','2025-05-30','Baja',1.5,'Pendiente'),(6,1,'Examen 2','Temas 1 a 4','2025-06-05','Alta',5.0,'Pendiente');
/*!40000 ALTER TABLE `tareas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'acadpulse'
--

--
-- Dumping routines for database 'acadpulse'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04 20:04:22
