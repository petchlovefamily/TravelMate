<?php
session_start();
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
include 'dbconfig.php';

$response = ["status" => "error", "message" => "Invalid request"];

// ตรวจสอบว่าผู้ใช้ล็อกอินหรือไม่
if (!isset($_SESSION["user_id"])) {
    echo json_encode(["status" => "error", "message" => "Unauthorized access"]);
    exit();
}

$user_id = $_SESSION["user_id"];

// ดึงข้อมูลสถานที่ยอดนิยม (Top Places)
$sql = "SELECT id, name, description, image, rating FROM places ORDER BY rating DESC LIMIT 5";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $places = [];
    while ($row = $result->fetch_assoc()) {
        $places[] = $row;
    }
    $response = ["status" => "success", "top_places" => $places];
} else {
    $response = ["status" => "error", "message" => "No places found"];
}

// ส่งข้อมูล JSON กลับไปยัง Frontend
echo json_encode($response);
$conn->close();
?>
