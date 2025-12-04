<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'dbconfig.php';
header("Content-Type: application/json");

$sql = "SELECT id, name, description, latitude, longitude, image FROM places";
$result = $conn->query($sql);

if ($result) {
    if ($result->num_rows > 0) {
        $places = [];
        while ($row = $result->fetch_assoc()) {
            $row['latitude'] = (float)$row['latitude'];
            $row['longitude'] = (float)$row['longitude'];
            $places[] = $row;
        }
        echo json_encode(["status" => "success", "data" => $places]);
    } else {
        echo json_encode(["status" => "error", "message" => "No places found"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Query failed", "error" => $conn->error]);
}

$conn->close();
?>
