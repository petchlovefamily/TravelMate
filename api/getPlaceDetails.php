<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'dbconfig.php';
header("Content-Type: application/json");

// ตรวจสอบว่ามีการส่ง `place_id` มาหรือไม่
if (!isset($_GET['place_id'])) {
    echo json_encode(["status" => "error", "message" => "Missing place_id"]);
    exit;
}

$place_id = intval($_GET['place_id']);

// ดึงข้อมูลสถานที่จาก MySQL
$sql = "SELECT * FROM places WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $place_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $place = $result->fetch_assoc();

    // ดึงข้อมูลรูปภาพของสถานที่
    $image_sql = "SELECT image_url FROM place_images WHERE place_id = ?";
    $image_stmt = $conn->prepare($image_sql);
    $image_stmt->bind_param("i", $place_id);
    $image_stmt->execute();
    $image_result = $image_stmt->get_result();

    $images = [];
    while ($row = $image_result->fetch_assoc()) {
        $images[] = $row['image_url'];
    }

    $place['images'] = $images;

    echo json_encode(["status" => "success", "data" => $place]);
} else {
    echo json_encode(["status" => "error", "message" => "Place not found"]);
}

$conn->close();
?>
