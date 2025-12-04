-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 20, 2025 at 06:22 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `travelmate`
--

-- --------------------------------------------------------

--
-- Table structure for table `comments`
--

CREATE TABLE `comments` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `user_name` varchar(255) NOT NULL,
  `comment` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `comments`
--

INSERT INTO `comments` (`id`, `place_id`, `user_name`, `comment`, `created_at`) VALUES
(12, 2, 'messi', 'Beautiful ❤️', '2025-03-20 13:48:08');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `favorites`
--

INSERT INTO `favorites` (`id`, `user_id`, `place_id`, `created_at`) VALUES
(41, 6, 2, '2025-03-20 14:02:41'),
(42, 6, 3, '2025-03-20 14:02:43');

-- --------------------------------------------------------

--
-- Table structure for table `places`
--

CREATE TABLE `places` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `travel_method` text NOT NULL,
  `opening_hours` varchar(255) NOT NULL,
  `price` varchar(255) NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `description` text NOT NULL,
  `image` text NOT NULL,
  `rating` float DEFAULT 0,
  `rating_count` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `places`
--

INSERT INTO `places` (`id`, `name`, `address`, `travel_method`, `opening_hours`, `price`, `latitude`, `longitude`, `created_at`, `description`, `image`, `rating`, `rating_count`) VALUES
(2, 'พระบรมมหาราชวัง', 'ถนนหน้าพระลาน แขวงพระบรมมหาราชวัง เขตพระนคร กรุงเทพมหานคร 10200', 'รถเมล์สาย 1, 3, 25 หรือเรือด่วนเจ้าพระยา', '08:30 - 16:30 น.', '500 บาท (ชาวต่างชาติ), คนไทยเข้าฟรี', 13.7500000, 100.4910000, '2025-03-17 14:21:52', 'ศูนย์กลางทางประวัติศาสตร์ของประเทศไทย.', 'https://d2e5ushqwiltxm.cloudfront.net/wp-content/uploads/sites/62/2023/02/07105213/rsz_wat-phra-kaew-temple-emerald-buddha-grand-palace-bangkok.jpg', 0, 0),
(3, 'วัดพระแก้ว', 'ถนนหน้าพระลาน แขวงพระบรมมหาราชวัง เขตพระนคร กรุงเทพมหานคร 10200', 'รถเมล์สาย 1, 3, 25 หรือเรือด่วนเจ้าพระยา', '08:30 - 16:30 น.', '500 บาท (รวมค่าเข้าพระบรมมหาราชวัง)', 13.7510000, 100.4920000, '2025-03-17 16:18:13', 'วัดที่มีพระแก้วมรกตและสถาปัตยกรรมที่สวยงาม.', 'https://img.kapook.com/u/2019/pattra/pattraveljuly2019/travel262.jpg', 0, 0),
(4, 'วัดอรุณราชวราราม', '34 ถนนวังเดิม แขวงวัดอรุณ เขตบางกอกใหญ่ กรุงเทพมหานคร 10600', 'เรือข้ามฟากจากท่าเตียน หรือรถเมล์สาย 19, 57, 83', '08:00 - 18:00 น.', '50 บาท', 13.7432000, 100.4880000, '2025-03-17 16:18:26', 'วัดที่มีพระแก้วมรกตและสถาปัตยกรรมที่สวยงาม.', 'https://d2e5ushqwiltxm.cloudfront.net/wp-content/uploads/sites/62/2024/09/24083816/temple-in-bangkok.jpg', 0, 0),
(5, 'วัดโพธิ์', '2 ถนนสนามไชย แขวงพระบรมมหาราชวัง เขตพระนคร กรุงเทพมหานคร 10200', 'รถเมล์สาย 1, 3, 12 หรือเรือด่วนเจ้าพระยา', '08:00 - 18:30 น.', '200 บาท', 13.7465000, 100.4929000, '2025-03-17 16:18:26', 'วัดเก่าแก่ที่มีพระพุทธไสยาสน์ขนาดใหญ่.', 'https://www.matichon.co.th/wp-content/uploads/2018/09/mSQWlZdCq5b6ZLkvNCs8OEAJB29pZXeR-1024x576.jpg', 0, 0),
(6, 'ไอคอนสยาม', '299 ถนนเจริญนคร เขตคลองสาน กรุงเทพมหานคร 10600', 'BTS สายสีทอง ลงสถานีเจริญนคร หรือเรือรับส่งจากท่าสะพานตากสิน', '10:00 - 22:00 น.', 'ฟรี', 13.7260000, 100.5102000, '2025-03-17 16:18:26', 'ศูนย์การค้าและแหล่งท่องเที่ยวริมแม่น้ำเจ้าพระยา.', 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/24/58/07/d4/iconsiam.jpg?w=900&h=500&s=1', 0, 0),
(7, 'สวนลุมพินี', 'ถนนพระรามที่ 4 แขวงลุมพินี เขตปทุมวัน กรุงเทพมหานคร 10330', 'BTS สถานีศาลาแดง หรือ MRT สถานีสีลม', '04:30 - 21:00 น.', 'ฟรี', 13.7296000, 100.5400000, '2025-03-17 16:18:26', 'สวนสาธารณะขนาดใหญ่ที่เป็นที่นิยมสำหรับการพักผ่อน.', 'https://media.readthecloud.co/wp-content/uploads/2021/09/29150602/lumpini-park-10-750x395.jpg', 0, 0),
(8, 'ตลาดนัดจตุจักร', 'ถนนพหลโยธิน แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900', 'BTS สถานีหมอชิต หรือ MRT สถานีจตุจักร', '09:00 - 18:00 น. (เฉพาะวันเสาร์-อาทิตย์)', 'ฟรี', 13.8000000, 100.5510000, '2025-03-17 16:18:26', 'ตลาดสุดสัปดาห์ที่ใหญ่ที่สุดในกรุงเทพฯ.', 'https://media.tarad.com/m/mljewelry_stones/img-lib/article_e34cb6ea0c.jpg', 5, 1),
(9, 'ซอยสุขุมวิท 55 (ทองหล่อ)', 'ซอยสุขุมวิท 55 แขวงคลองตัน เขตวัฒนา กรุงเทพมหานคร 10110', 'BTS สถานีทองหล่อ', 'ตลอด 24 ชั่วโมง', 'ฟรี', 13.7242000, 100.5766000, '2025-03-17 16:18:26', 'ย่านบันเทิงและร้านอาหารสุดฮิตของกรุงเทพฯ.', 'https://www.genie-property.com/storage/media/blog/151/16621084515175.jpg', 0, 0),
(20, 'หอศิลป์กรุงเทพมหานคร (BACC)', '939 ถนนพระรามที่ 1 แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330', 'BTS สถานีสยาม', '10:00 - 21:00 น. (ปิดวันจันทร์)', 'ฟรี', 13.7466000, 100.5301000, '2025-03-18 13:37:46', 'ศูนย์ศิลปะและนิทรรศการร่วมสมัย.', 'https://upload.wikimedia.org/wikipedia/commons/b/b2/BKK_Art_and_Culture_Centre_%28II%29.jpg', 0, 0),
(21, 'พิพิธภัณฑ์ศิลปะไทยร่วมสมัย', '499 ถนนกำแพงเพชร 6 แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900', 'MRT สถานีกำแพงเพชร', '10:00 - 18:00 น. (ปิดวันจันทร์)', '250 บาท (ผู้ใหญ่), 100 บาท (นักเรียน/นักศึกษา)', 13.8045000, 100.5611000, '2025-03-18 13:38:02', 'แหล่งรวบรวมศิลปะร่วมสมัยของไทย.', 'https://res.cloudinary.com/pillarshotels/image/upload/f_auto/web/cms/resources/attractions/remocadsc7936-765x5102-1-w1800h1360.jpeg', 0, 0),
(22, 'เยาวราช', 'ถนนเยาวราช แขวงจักรวรรดิ เขตสัมพันธวงศ์ กรุงเทพมหานคร 10100', 'MRT สถานีวัดมังกร หรือรถประจำทาง', 'ตลอด 24 ชั่วโมง', 'ฟรี', 13.7417000, 100.5086000, '2025-03-18 13:38:54', 'ย่านไชน่าทาวน์ที่เต็มไปด้วยอาหารอร่อย.', 'https://s359.kapook.com/pagebuilder/9e28790f-58bb-40e8-9417-c1d154863245.jpg', 0, 0),
(25, 'มหานคร สกายวอล์ค', '114 ถนนนราธิวาสราชนครินทร์ แขวงช่องนนทรี เขตยานนาวา กรุงเทพมหานคร 10120', 'BTS สถานีช่องนนทรี', '10:00 - 22:00 น.', 'ฟรี', 13.7245000, 100.5293000, '2025-03-18 13:40:29', 'จุดชมวิวที่สูงที่สุดในกรุงเทพฯ.', 'https://res.klook.com/images/fl_lossy.progressive,q_65/c_fill,w_3000,h_2002/w_80,x_15,y_15,g_south_west,l_Klook_water_br_trans_yhcmh3/activities/mokwojnzcecbhqvcqmgi/%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B9%80%E0%B8%82%E0%B9%89%E0%B8%B2%E0%B8%88%E0%B8%B8%E0%B8%94%E0%B8%8A%E0%B8%A1%E0%B8%A7%E0%B8%B4%E0%B8%A7%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3%E0%B8%AA%E0%B8%81%E0%B8%B2%E0%B8%A2%E0%B8%A7%E0%B8%AD%E0%B8%A5%E0%B9%8C%E0%B8%84-Klook%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%97%E0%B8%A8%E0%B9%84%E0%B8%97%E0%B8%A2.jpg', 0, 0),
(26, 'เอเชียทีค เดอะ ริเวอร์ฟร้อนท์', '2194 ถนนเจริญนคร แขวงคลองต้นไทร เขตคลองสาน กรุงเทพมหานคร 10600', 'BTS สถานีสะพานตากสิน หรือเรือโดยสารเจ้าพระยา', '11:00 - 24:00 น.', 'ฟรี', 13.7046000, 100.5093000, '2025-03-18 13:44:21', 'ตลาดกลางคืนริมแม่น้ำเจ้าพระยาที่ได้รับความนิยม.', 'https://a.travel-assets.com/findyours-php/viewfinder/images/res70/489000/489094-asiatique-the-riverfront.jpg', 0, 0),
(27, 'สวนหลวง ร.9', 'ถนนเฉลิมพระเกียรติ ร.9 แขวงหนองบอน เขตประเวศ กรุงเทพมหานคร 10250', 'รถโดยสารประจำทางสาย 206, รถแท็กซี่, หรือรถยนต์ส่วนตัว', '05:00 - 19:00 น.', '10 บาทต่อคน', 13.6811000, 100.6637000, '2025-03-18 13:44:21', 'สวนสาธารณะและสวนพฤกษศาสตร์ที่ใหญ่ที่สุดในกรุงเทพฯ เหมาะสำหรับออกกำลังกายและพักผ่อน.', 'https://greener.bangkok.go.th/wp-content/uploads/2024/05/2024-01-05-900x675.jpg', 0, 0),
(28, 'ช่างชุ่ย', 'ถนนเจริญกรุง แขวงบางคอแหลม เขตบางคอแหลม กรุงเทพมหานคร 10120', 'BTS สถานีสุรศักดิ์ หรือเรือโดยสารคลองแสนแสบ', 'ตลอด 24 ชั่วโมง', 'ฟรี', 13.7913000, 100.4560000, '2025-03-18 13:44:21', 'แหล่งสร้างสรรค์งานศิลปะและคาเฟ่สุดชิค.', 'https://travel.mthai.com/app/uploads/2017/06/19399597_1548178641890036_6232075104146863570_n.jpg', 0, 0),
(29, 'ศูนย์การค้ามาบุญครอง (MBK Center)', '444 ถนนพญาไท แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330', 'BTS สถานีสนามกีฬาแห่งชาติ (ทางออก 4) หรือรถโดยสารประจำทางหลายสาย', '10:00 - 22:00 น.', 'ฟรี', 13.7465000, 100.5296000, '2025-03-18 13:44:21', 'ศูนย์การค้าชื่อดังใจกลางกรุงเทพฯ ที่มีสินค้าแฟชั่น อิเล็กทรอนิกส์ ของฝาก และร้านอาหารหลากหลาย.', 'https://www.mbk-center.co.th/img/content/mbk_about_01.jpg', 0, 0),
(30, 'เยาวราช', 'ถนนเยาวราช แขวงจักรวรรดิ เขตสัมพันธวงศ์ กรุงเทพมหานคร 10100', 'MRT สถานีวัดมังกร หรือรถประจำทาง', 'ตลอด 24 ชั่วโมง', 'ฟรี', 13.7417000, 100.5086000, '2025-03-18 13:46:30', 'ย่านไชน่าทาวน์ที่เต็มไปด้วยอาหารอร่อย.', 'https://s359.kapook.com/pagebuilder/9e28790f-58bb-40e8-9417-c1d154863245.jpg', 0, 0),
(31, 'สามย่าน มิตรทาวน์ (Samyan Mitrtown)', '944 ถนนพระรามที่ 4 แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330', 'MRT สถานีสามย่าน (ทางออก 2) หรือรถโดยสารประจำทางหลายสาย', 'เปิดตลอด 24 ชั่วโมง (บางร้านค้าอาจมีเวลาทำการต่างกัน)', 'ฟรี', 13.7324000, 100.5301000, '2025-03-18 13:48:14', 'ศูนย์การค้าและคอมมูนิตี้มอลล์ที่เปิดตลอด 24 ชั่วโมง มีร้านอาหาร คาเฟ่ ร้านหนังสือ และ Co-Working Space.', 'https://img.wongnai.com/p/1920x0/2019/09/26/8871bf59f5904878b48f190580d5fda5.jpg', 0, 0),
(32, 'ศาลหลักเมืองกรุงเทพฯ', 'ถนนหลานหลวง แขวงวัดโสมนัส เขตป้อมปราบศัตรูพ่าย กรุงเทพมหานคร 10100', 'MRT สถานีสามยอด', '06:00 - 18:00 น.', 'ฟรี', 13.7516000, 100.4912000, '2025-03-18 13:48:14', 'ศาลเจ้าที่สำคัญทางศาสนาและประวัติศาสตร์.', 'https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcRg6pkrflXWoQu0o3nZMWqWhmq9mHlbR2G3p8KMAYcn3_7Lb1p5mk3IPGGAbkSYzMnv0sDx8q6lgJolAssaoSKSzmffs4f1Ir9Ct0zmxw', 0, 0),
(33, 'พิพิธภัณฑ์เด็กกรุงเทพฯ', '810 ถนนกำแพงเพชร 2 แขวงจตุจักร เขตจตุจักร กรุงเทพมหานคร 10900', 'MRT สถานีจตุจักร', '10:00 - 16:00 น. (ปิดวันจันทร์)', '70 บาท', 13.8186000, 100.5637000, '2025-03-18 13:48:14', 'พิพิธภัณฑ์ที่ให้เด็กได้เรียนรู้และสนุกสนาน.', 'https://www.tcijthai.com/ckfinder/userfiles/images/12(39).jpg', 0, 0),
(34, 'สยามพารากอน', '991 ถนนพระรามที่ 1 แขวงปทุมวัน เขตปทุมวัน กรุงเทพมหานคร 10330', 'BTS สถานีสยาม', '10:00 - 22:00 น.', 'ฟรี', 13.7461000, 100.5345000, '2025-03-18 13:48:14', 'ศูนย์การค้าหรูใจกลางกรุงเทพฯ.', 'https://www.siamparagon.co.th/public/images/aboutus/SPD.jpg', 0, 0);

-- --------------------------------------------------------

--
-- Table structure for table `place_images`
--

CREATE TABLE `place_images` (
  `id` int(11) NOT NULL,
  `place_id` int(11) NOT NULL,
  `image_url` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `place_images`
--

INSERT INTO `place_images` (`id`, `place_id`, `image_url`) VALUES
(4, 2, 'https://res.cloudinary.com/pillarshotels/image/upload/f_auto/web/cms/resources/attractions/the-grand-palace-w1800h1360.jpg'),
(5, 2, 'https://lh6.googleusercontent.com/proxy/o3zMgLvyIHKRk1r-Fc1sXxAH7HgWKrK6yuVMUnr6-3IWi23ePPTcTSybELd4_yEo_ye-6k10ND1ONXMPlVypWo--8V1pqXk'),
(6, 2, 'https://image.bangkokbiznews.com/image/kt/media/image/fileupload1/source/162831322364.jpg?1628313356370?x-image-process=style/lg-webp'),
(7, 3, 'https://d2e5ushqwiltxm.cloudfront.net/wp-content/uploads/sites/62/2024/08/29075839/bangkok-temple.jpg'),
(8, 3, 'https://www.thairentecocar.co.th/images/editor/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B9%81%E0%B8%81%E0%B9%89%E0%B8%A71.jpg'),
(9, 3, 'https://mpics.mgronline.com/pics/Images/566000001121203.JPEG'),
(10, 4, 'https://d2e5ushqwiltxm.cloudfront.net/wp-content/uploads/sites/62/2024/09/24083816/temple-in-bangkok.jpg'),
(11, 4, 'https://img.kapook.com/u/2023/sireeporn/Travel-04/wat-arun01.jpg'),
(12, 4, 'https://mpics.mgronline.com/pics/Images/566000001121203.JPEG'),
(13, 5, 'https://www.watpho.com/public/images/content/content_26221-12-2018%2021_29_57.jpg'),
(14, 5, 'https://www.watpho.com/public/images/slide/slide_14.jpg'),
(15, 5, 'https://static.thairath.co.th/media/dFQROr7oWzulq5FZUH2eBnBtcsj3DY4unC1EsrqUYwQ57eSM2pOCAI0EGGvkUdbIw1i.jpg'),
(16, 6, 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/24/58/07/d4/iconsiam.jpg?w=900&h=500&s=1'),
(17, 6, 'https://www.thereporters.co/wp-content/uploads/2020/11/Cover-NOVEMBER20_018.jpg'),
(18, 6, 'https://media.timeout.com/images/105828856/750/422/image.jpg'),
(19, 7, 'https://media.readthecloud.co/wp-content/uploads/2021/09/29150602/lumpini-park-10-750x395.jpg'),
(20, 7, 'https://static.cdntap.com/tap-assets-prod/wp-content/uploads/sites/25/2022/04/travel-1200-10.jpg'),
(21, 7, 'https://img.kapook.com/image/Travel_1/bangkok/l4.jpg'),
(22, 8, 'https://media.tarad.com/m/mljewelry_stones/img-lib/article_e34cb6ea0c.jpg'),
(23, 8, 'https://tatnewsthai.org/userfiles/files/_MG_5876.jpg'),
(24, 8, 'https://www.baanlaesuan.com/app/uploads/2018/10/DSC07095.jpg'),
(25, 9, 'https://www.genie-property.com/storage/media/blog/151/16621084515175.jpg'),
(26, 9, 'https://www.vacationistmag.com/wp-content/uploads/2020/08/The-Commons-9902.jpg'),
(27, 9, 'https://p16-va.lemon8cdn.com/tos-alisg-v-a3e477-sg/o0VTbAY9tQ2E7QGbIFIASlnkAfKeDBYuCg1Pxq~tplv-tej9nj120t-origin.webp'),
(40, 20, 'https://www.bacc.or.th/wp-content/uploads/2023/12/image-9.png'),
(41, 20, 'https://www.bacc.or.th/wp-content/uploads/2024/07/MG_9128-1560x1040.jpg'),
(42, 20, 'https://cbtthailand.dasta.or.th/upload-file-api/Resources/RelateAttraction/Images/RAT100750/1.jpeg'),
(43, 21, 'https://res.cloudinary.com/pillarshotels/image/upload/f_auto/web/cms/resources/attractions/remocadsc7936-765x5102-1-w1800h1360.jpeg'),
(44, 21, 'https://db.sac.or.th/museum/images/Museum/1228/01%20(3).jpg'),
(45, 21, 'https://www.sombattour.com/files/large/1f61a82616db12b'),
(46, 22, 'https://p-u.popcdn.net/blogs/covers/000/000/459/cover/00.Blog_Cover.jpg?1579496567'),
(47, 22, 'https://www.prachachat.net/wp-content/uploads/2024/07/Yaowarat.jpg'),
(48, 22, 'https://www.makesend.asia/wp-content/uploads/2023/05/%E0%B9%80%E0%B8%A2%E0%B8%B2%E0%B8%A7%E0%B8%A3%E0%B8%B2%E0%B8%8A.jpg'),
(49, 22, 'https://p-u.popcdn.net/blogs/covers/000/000/459/cover/00.Blog_Cover.jpg?1579496567'),
(50, 22, 'https://www.prachachat.net/wp-content/uploads/2024/07/Yaowarat.jpg'),
(51, 22, 'https://www.makesend.asia/wp-content/uploads/2023/05/%E0%B9%80%E0%B8%A2%E0%B8%B2%E0%B8%A7%E0%B8%A3%E0%B8%B2%E0%B8%8A.jpg'),
(52, 25, 'https://s.isanook.com/tr/0/ud/284/1422909/hrjy.jpg'),
(53, 25, 'https://mpics.mgronline.com/pics/Images/563000009816901.JPEG'),
(54, 25, 'https://image.kkday.com/v2/image/get/w_960%2Cc_fit%2Cq_55%2Ct_webp/s1.kkday.com/product_20739/20230323041858_rMAJ3/jpg'),
(55, 26, 'https://www.fun-d.net/wp-content/uploads/2022/08/Asiatique-1.jpg'),
(56, 26, 'https://image-tc.galaxy.tf/wijpeg-bvf8o0thuumeour74h7u2u4eh/06-asiatique-the-riverfront.jpg'),
(57, 26, 'https://a.travel-assets.com/findyours-php/viewfinder/images/res70/489000/489094-asiatique-the-riverfront.jpg'),
(58, 27, 'https://www.debotan.com/wp-content/uploads/2019/04/009-20190305-091530.jpg'),
(59, 27, 'https://cbtthailand.dasta.or.th/upload-file-api/Resources/RelateAttraction/Images/RAT101042/1.jpeg'),
(60, 27, 'https://greener.bangkok.go.th/wp-content/uploads/2024/05/2024-01-05-900x675.jpg'),
(61, 28, 'https://travel.mthai.com/app/uploads/2017/06/19399597_1548178641890036_6232075104146863570_n.jpg'),
(62, 28, 'https://edtprod1.edtguide.com/edtguide/assets/_1200x675_crop_center-center_82_line/DSC04723_2022-02-10-022334_lzjr.jpg'),
(63, 28, 'https://www.ryoiireview.com/upload/article/202206/1655104801_e90766d01505a9ec5ac288a783f7acb2.jpg'),
(64, 29, 'https://image-tc.galaxy.tf/wijpeg-6b554uqwakxanz7pp1e678srw/mbk.jpg'),
(65, 29, 'https://marketeeronline.co/archives/244617/mbk-tive2-2-graphicn.jpg'),
(66, 29, 'https://image.makewebeasy.net/makeweb/m_1920x0/hgwfwwMtL/DefaultData/sumber_foto_google_com_MBK.jpg'),
(67, 31, 'https://image.posttoday.com/media/content/2019/09/20/886EF6988A6044CB8DFDAFC870997CE2.jpg'),
(68, 31, 'https://i0.wp.com/marketeeronline.co/wp-content/uploads/2021/11/Samyan-Mitrtown-Celebrates-Life_01.jpg?fit=2048%2C1365&ssl=1'),
(69, 31, 'https://www.nipponpaintdecor.com/wp-content/uploads/2021/06/NPP-PR_51.jpg'),
(70, 32, 'https://static.thairath.co.th/media/4DQpjUtzLUwmJZZPHY6d7F5Sw5VHNA7woEiLSlk8XoIJ.jpg'),
(71, 32, 'https://cms.dmpcdn.com/travel/2021/11/05/6d775b20-3e05-11ec-8642-e1319bab5bbb_original.jpg'),
(72, 32, 'https://www.silpa-mag.com/wp-content/uploads/2024/07/Cover-photo-5.png'),
(73, 33, 'https://www.tcijthai.com/ckfinder/userfiles/images/12(39).jpg'),
(74, 33, 'https://bkk-cdm.com/_nuxt/img/sun3.a024e3e.jpg'),
(75, 33, 'https://cbtthailand.dasta.or.th/upload-file-api/Resources/RelateAttraction/Images/RAT101019/1.jpeg'),
(76, 34, 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/23/d7/7c/c2/apply-tourist-card-to.jpg?w=1200&h=-1&s=1'),
(77, 34, 'https://www.prachachat.net/wp-content/uploads/2022/02/1131784.jpg'),
(78, 34, 'https://www.mallbangkok.com/wp-content/uploads/2022/09/01.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `profile_picture` varchar(255) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `profile_picture`, `bio`, `created_at`, `updated_at`) VALUES
(6, 'messi', 'messi@gmail.com', '$2y$10$KdyzSdQZQvKBKWtVgRH0KODG1X5NxQxIhpt6ZN725m6FjKfpA54SK', NULL, NULL, '2025-03-20 13:41:40', '2025-03-20 13:41:40');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `place_id` (`place_id`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`place_id`),
  ADD KEY `place_id` (`place_id`);

--
-- Indexes for table `places`
--
ALTER TABLE `places`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `place_images`
--
ALTER TABLE `place_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `place_id` (`place_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `comments`
--
ALTER TABLE `comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT for table `places`
--
ALTER TABLE `places`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `place_images`
--
ALTER TABLE `place_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `comments`
--
ALTER TABLE `comments`
  ADD CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `place_images`
--
ALTER TABLE `place_images`
  ADD CONSTRAINT `place_images_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `places` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
