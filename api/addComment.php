<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
include 'dbconfig.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['place_id'], $data['user_name'], $data['comment'])) {
    echo json_encode(["status" => "error", "message" => "Invalid input"]);
    exit();
}

$place_id = intval($data['place_id']);
$user_name = trim($data['user_name']);
$comment = trim($data['comment']);

$sql = "INSERT INTO comments (place_id, user_name, comment) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("iss", $place_id, $user_name, $comment);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Comment added successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to add comment"]);
}

$stmt->close();
$conn->close();
?>
