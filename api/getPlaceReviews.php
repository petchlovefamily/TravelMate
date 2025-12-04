<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
include 'dbconfig.php';

$place_id = isset($_GET['place_id']) ? intval($_GET['place_id']) : 0;

$sql = "SELECT id, user_name, comment, rating, created_at FROM reviews WHERE place_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $place_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $reviews = [];
    while ($row = $result->fetch_assoc()) {
        $reviews[] = $row;
    }
    echo json_encode(["status" => "success", "reviews" => $reviews]);
} else {
    echo json_encode(["status" => "error", "message" => "No reviews found"]);
}

$stmt->close();
$conn->close();
?>
