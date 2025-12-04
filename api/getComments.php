<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
include 'dbconfig.php';

if (!isset($_GET['place_id'])) {
    echo json_encode(["status" => "error", "message" => "Place ID is required"]);
    exit();
}

$place_id = intval($_GET['place_id']);

$sql = "SELECT id, user_name, comment, created_at FROM comments WHERE place_id = ? ORDER BY created_at DESC";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $place_id);
$stmt->execute();
$result = $stmt->get_result();

$comments = [];
while ($row = $result->fetch_assoc()) {
    $comments[] = $row;
}

echo json_encode(["status" => "success", "data" => $comments]);

$conn->close();
?>
