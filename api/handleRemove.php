<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

include 'dbconfig.php';
header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

// ✅ Debug log
file_put_contents("debug_remove.log", json_encode($data) . PHP_EOL, FILE_APPEND);

if (!isset($data['user_id']) || !isset($data['place_id'])) {
    echo json_encode(["status" => "error", "message" => "Missing user_id or place_id"]);
    exit;
}

$user_id = intval($data['user_id']);
$place_id = intval($data['place_id']);

$sql = "DELETE FROM favorites WHERE user_id = ? AND place_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $user_id, $place_id);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Bookmark removed"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to remove bookmark"]);
}

$stmt->close();
$conn->close();
?>
