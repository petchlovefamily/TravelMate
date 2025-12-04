<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include 'dbconfig.php';

// ✅ ตรวจสอบว่ามี `user_id` หรือไม่
if (!isset($_POST['user_id'])) {
    echo json_encode(["status" => "error", "message" => "ข้อมูลไม่ครบถ้วน"]);
    exit;
}

$user_id = intval($_POST['user_id']);
$name = isset($_POST['name']) ? $conn->real_escape_string($_POST['name']) : null;
$bio = isset($_POST['bio']) ? $conn->real_escape_string($_POST['bio']) : null;
$updateFields = [];

// ✅ อัปเดตชื่อ
if (!empty($name)) {
    $updateFields[] = "name = '$name'";
}

// ✅ อัปเดต Bio
if (!empty($bio)) {
    $updateFields[] = "bio = '$bio'";
}

// ✅ ตรวจสอบและอัปโหลดรูปภาพ
if (!empty($_FILES['profile_picture']['tmp_name'])) {
    $upload_dir = "uploads/";
    $file_name = "profile_" . $user_id . "_" . time() . ".jpg";
    $target_file = $upload_dir . basename($file_name);

    if (move_uploaded_file($_FILES["profile_picture"]["tmp_name"], $target_file)) {
        $updateFields[] = "profile_picture = '$target_file'";
    } else {
        echo json_encode(["status" => "error", "message" => "อัปโหลดไฟล์ไม่สำเร็จ"]);
        exit;
    }
}

// ✅ อัปเดตฐานข้อมูล
if (!empty($updateFields)) {
    $query = "UPDATE users SET " . implode(", ", $updateFields) . " WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();

    if ($stmt->affected_rows > 0) {
        echo json_encode(["status" => "success", "message" => "โปรไฟล์อัปเดตเรียบร้อย"]);
    } else {
        echo json_encode(["status" => "error", "message" => "ไม่สามารถอัปเดตฐานข้อมูล"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "ไม่มีข้อมูลใหม่ที่ต้องอัปเดต"]);
}

$stmt->close();
$conn->close();
?>
