<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

include 'dbconfig.php';
header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

// ✅ Debug log
file_put_contents("debug_like.log", json_encode($data) . PHP_EOL, FILE_APPEND);

if (!isset($data['user_id']) || !isset($data['place_id'])) {
    echo json_encode(["status" => "error", "message" => "Missing user_id or place_id"]);
    exit;
}

$user_id = intval($data['user_id']);
$place_id = intval($data['place_id']);

// ✅ เช็คว่า user นี้เคยไลค์หรือยัง
$stmt_check = $conn->prepare("SELECT * FROM favorites WHERE user_id = ? AND place_id = ?");
$stmt_check->bind_param("ii", $user_id, $place_id);
$stmt_check->execute();
$stmt_check->store_result();

if ($stmt_check->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "คุณกดไลค์สถานที่นี้แล้ว"]);
} else {
    $stmt_insert = $conn->prepare("INSERT INTO favorites (user_id, place_id) VALUES (?, ?)");
    $stmt_insert->bind_param("ii", $user_id, $place_id);
    
    if ($stmt_insert->execute()) {
        echo json_encode(["status" => "success", "message" => "Liked successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error saving like"]);
    }
}

$conn->close();
?>
