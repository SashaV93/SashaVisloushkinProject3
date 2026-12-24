-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: vacations
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `vacations`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `vacations` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `vacations`;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `userId` int NOT NULL,
  `vacationId` int NOT NULL,
  PRIMARY KEY (`userId`,`vacationId`),
  KEY `likesVacation` (`vacationId`),
  CONSTRAINT `likesUser` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `likesVacation` FOREIGN KEY (`vacationId`) REFERENCES `vacations` (`vacationId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES (5,1),(6,1),(8,1),(2,2),(4,2),(5,2),(6,2),(9,2),(2,3),(8,3),(3,4),(4,4),(5,4),(6,4),(7,4),(8,4),(9,4),(3,5),(5,5),(7,5),(9,5),(3,6),(4,6),(5,6),(6,6),(7,6),(9,6),(2,7),(7,7),(9,7),(2,8),(4,8),(6,8),(8,8),(9,8),(2,9),(3,9),(4,9),(5,9),(6,9),(7,9),(8,9),(9,9),(2,10),(3,10),(4,10),(9,10),(2,11),(3,11),(4,11),(5,11),(7,11),(8,11),(4,12),(5,12),(7,12),(8,12),(9,12),(4,13),(6,13),(8,13),(2,14),(3,14),(4,14),(6,14),(7,14),(8,14),(4,15),(6,15),(7,15),(9,15),(3,16),(7,16);
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `userId` int NOT NULL AUTO_INCREMENT,
  `firstName` varchar(50) NOT NULL,
  `lastName` varchar(50) NOT NULL,
  `email` varchar(254) NOT NULL,
  `password` char(60) NOT NULL COMMENT 'bcrypt hash',
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  PRIMARY KEY (`userId`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Maya','Levi','admin@vacations.com','$2b$10$kN8I9QtTY07TbPHYPW7Xv.zVQjHg/6x3gHapHdFG9jtitvzAc7cwO','admin'),(2,'Daniel','Cohen','user@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(3,'Noa','Mizrahi','noa@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(4,'Amit','Peretz','amit@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(5,'Yael','Friedman','yael@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(6,'Omer','Biton','omer@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(7,'Tamar','Katz','tamar@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(8,'Eitan','Shapiro','eitan@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user'),(9,'Lior','Azulay','lior@vacations.com','$2b$10$8DzOmyXaZk0shZuZs/pjAO7/4c/fe37jJv6blkIG5xaWZlEjDPCRO','user');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `vacationId` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(100) NOT NULL,
  `description` varchar(2000) NOT NULL,
  `startDate` date NOT NULL,
  `endDate` date NOT NULL,
  `price` decimal(7,2) NOT NULL,
  `imageName` varchar(100) NOT NULL,
  PRIMARY KEY (`vacationId`),
  KEY `startDate` (`startDate`),
  CONSTRAINT `validDates` CHECK ((`endDate` >= `startDate`)),
  CONSTRAINT `validPrice` CHECK ((`price` between 0 and 10000))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (1,'Rhodes','Spend a week on the Greek island of Rhodes. Walk the medieval lanes of Rhodes Old Town, climb to the Acropolis of Lindos for a view over St. Paul\'s Bay, and finish each day with grilled fish at a seaside taverna.','2026-10-09','2026-10-16',780.00,'rhodes.jpg'),(2,'Corfu','Green hills meet turquoise coves on the Greek island of Corfu. Swim and take a boat to the caves of Paleokastritsa, visit the Achilleion Palace, and stroll under the arches of the Liston in Corfu Town.','2026-10-24','2026-10-31',840.00,'corfu.jpg'),(3,'Marrakech','Discover the souks, gardens and palaces of Marrakech, Morocco. Visit the Bahia Palace and the Majorelle Garden, sleep in a traditional riad, and watch Jemaa el-Fnaa square fill with food stalls at sunset. Includes a day trip to the Atlas Mountains.','2026-11-20','2026-11-27',960.00,'marrakech.jpg'),(4,'Rovaniemi','A winter stay in Finnish Lapland, right on the Arctic Circle. Meet Santa at Santa Claus Village, ride a husky sled through the snowy forest, warm up in a Finnish sauna, and head out at night to look for the northern lights.','2026-12-12','2027-01-23',2450.00,'rovaniemi.jpg'),(5,'Vienna','Celebrate the winter season in the capital of Austria. Tour Schönbrunn Palace, hear a concert in one of the city\'s historic halls, enjoy the festive markets, and take a break with coffee and Sachertorte in a classic Viennese café.','2026-12-18','2027-01-08',1390.00,'vienna.jpg'),(6,'Phuket','Trade winter for the beaches of southern Thailand. Take a speedboat to the Phi Phi Islands, snorkel in clear warm water, explore the colorful old town of Phuket, and taste fresh Thai cooking at the night markets.','2026-12-20','2027-03-05',1870.00,'phuket.jpg'),(7,'Zermatt','Ski below the Matterhorn in the car-free Swiss village of Zermatt. The area has slopes for every level, a cogwheel railway up to Gornergrat with views of the surrounding glaciers, and cozy chalets for fondue evenings.','2027-01-10','2027-01-17',3280.00,'zermatt.jpg'),(8,'Rome','Four days of history and food in the capital of Italy. See the Colosseum and the Roman Forum, visit the Vatican Museums and the Sistine Chapel, toss a coin into the Trevi Fountain, and find your favorite trattoria in Trastevere.','2027-02-14','2027-02-18',890.00,'rome.jpg'),(9,'Kyoto','Visit Kyoto, Japan, in cherry blossom season. See the golden pavilion of Kinkaku-ji, walk through the thousands of red gates of Fushimi Inari, join a tea ceremony, and take a day trip to the friendly deer of Nara.','2027-03-25','2027-04-05',3650.00,'kyoto.jpg'),(10,'Barcelona','Sun, architecture and tapas on the coast of Spain. Explore Gaudí\'s Sagrada Família and Park Güell, wander through the Gothic Quarter, taste your way around La Boqueria market, and relax on Barceloneta beach.','2027-04-20','2027-04-26',1080.00,'barcelona.jpg'),(11,'Santorini','Whitewashed houses and blue domes above the caldera of Santorini, Greece. Walk the cliff path from Fira to Oia, sail to the volcano and its hot springs, taste the local wine, and watch one of the world\'s best-known sunsets.','2027-05-18','2027-05-25',1720.00,'santorini.jpg'),(12,'Paris','A classic week in the capital of France. Go up the Eiffel Tower, spend a day at the Louvre, cruise the Seine under the Pont Alexandre III, stroll through Montmartre, and take a day trip to the Palace of Versailles.','2027-06-10','2027-06-17',1540.00,'paris.jpg'),(13,'Reykjavik','Explore Iceland under the midnight sun. Drive the Golden Circle to the Gullfoss waterfall and the geysers, bathe in the Blue Lagoon, go whale watching from the old harbor, and continue along the black beaches of the south coast.','2027-07-05','2027-07-13',2990.00,'reykjavik.jpg'),(14,'Bali','Temples, rice terraces and surf on the Indonesian island of Bali. Visit the lake temple of Ulun Danu Beratan, cycle around the green terraces of Ubud, take a surfing lesson in Canggu, and unwind with a Balinese massage.','2027-08-02','2027-08-14',2150.00,'bali.jpg'),(15,'New York','See New York City, USA, in early autumn. Walk across the Brooklyn Bridge, catch a Broadway show, visit the Metropolitan Museum of Art, rent a bike in Central Park, and look over the skyline from the top of Rockefeller Center.','2027-09-15','2027-09-23',2680.00,'new-york.jpg'),(16,'Cape Town','Mountains and ocean at the tip of South Africa. Ride the cable car up Table Mountain, meet the penguins of Boulders Beach, drive along Chapman\'s Peak to the Cape of Good Hope, and tour the vineyards of Stellenbosch.','2027-11-04','2027-11-14',2890.00,'cape-town.jpg');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
