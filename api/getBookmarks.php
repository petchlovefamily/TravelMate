<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
include 'dbconfig.php';

if (!isset($_GET['user_id'])) {
    echo json_encode(["status" => "error", "message" => "User ID is required"]);
    exit();
}

$user_id = intval($_GET['user_id']);

file_put_contents("debug_get_bookmarks.log", "Fetching Bookmarks for user_id: " . $user_id . PHP_EOL, FILE_APPEND); // ✅ Debug ค่า user_id

$sql = "SELECT places.id, places.name, places.description, places.image
        FROM favorites 
        JOIN places ON favorites.place_id = places.id 
        WHERE favorites.user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$bookmarks = [];
while ($row = $result->fetch_assoc()) {
    $bookmarks[] = $row;
}

file_put_contents("debug_get_bookmarks.log", "Data: " . json_encode($bookmarks) . PHP_EOL, FILE_APPEND); // ✅ Debug ข้อมูลที่ส่งกลับไป

echo json_encode(["status" => "success", "data" => $bookmarks]);

$conn->close();

?>
