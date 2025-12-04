<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
include 'dbconfig.php';

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['place_id'], $data['rating'])) {
    $place_id = intval($data['place_id']);
    $rating = floatval($data['rating']);

    $sql = "UPDATE places 
            SET rating = ((rating * rating_count) + ?) / (rating_count + 1),
                rating_count = rating_count + 1
            WHERE id = ?";

    $stmt = $conn->prepare($sql);
    if ($stmt === false) {
        echo json_encode(["status" => "error", "message" => $conn->error]);
        exit();
    }

    $stmt->bind_param("di", $rating, $place_id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success"]);
    } else {
        echo json_encode(["status" => "error", "message" => $stmt->error]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid input"]);
}

$conn->close();
?>
