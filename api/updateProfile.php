<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

include 'dbconfig.php';

// ✅ Debug: บันทึกค่าที่ได้รับ
file_put_contents("debug_log.txt", print_r($_POST, true) . "\n", FILE_APPEND);

// ✅ เช็คว่ามีค่า user_id หรือไม่
if (!isset($_POST['user_id'])) {
    echo json_encode(["status" => "error", "message" => "ข้อมูลไม่ครบถ้วน (user_id)"]);
    exit;
}

$user_id = intval($_POST['user_id']);
$name = isset($_POST['name']) ? $conn->real_escape_string($_POST['name']) : "";
$email = isset($_POST['email']) ? $conn->real_escape_string($_POST['email']) : "";
$bio = isset($_POST['bio']) ? $conn->real_escape_string($_POST['bio']) : "";
$password = isset($_POST['password']) ? $_POST['password'] : "";

$updateFields = [];

// ✅ ตรวจสอบว่า name, email และ bio ไม่เป็นค่าว่างก่อนอัปเดต
if (!empty($name)) {
    $updateFields[] = "name = '$name'";
}
if (!empty($email)) {
    // ตรวจสอบว่าอีเมลซ้ำกับผู้ใช้อื่นหรือไม่
    $checkEmailQuery = "SELECT id FROM users WHERE email = '$email' AND id != $user_id";
    $result = $conn->query($checkEmailQuery);
    if ($result->num_rows > 0) {
        echo json_encode(["status" => "error", "message" => "อีเมลนี้ถูกใช้งานแล้ว"]);
        exit;
    }
    $updateFields[] = "email = '$email'";
}
if (!empty($bio)) {
    $updateFields[] = "bio = '$bio'";
}

// ✅ ตรวจสอบและอัปเดตรหัสผ่าน
if (!empty($password)) {
    // เข้ารหัสรหัสผ่านก่อนบันทึก
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);
    $updateFields[] = "password = '$hashed_password'";
}

// ✅ ตรวจสอบและอัปโหลดรูปภาพ
if (!empty($_FILES['profile_picture']['tmp_name'])) {
    $upload_dir = "uploads/";
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }

    $file_name = "profile_" . $user_id . "_" . time() . ".jpg";
    $target_file = $upload_dir . basename($file_name);
    $file_url = "http://192.168.1.100/api/" . $target_file; // ✅ ใช้ URL เต็ม

    if (move_uploaded_file($_FILES["profile_picture"]["tmp_name"], $target_file)) {
        $updateFields[] = "profile_picture = '$file_url'"; // ✅ บันทึก URL เต็มลงฐานข้อมูล
    } else {
        echo json_encode(["status" => "error", "message" => "อัปโหลดไฟล์ไม่สำเร็จ"]);
        exit;
    }
}

// ✅ ถ้ามีข้อมูลต้องอัปเดต
if (!empty($updateFields)) {
    $query = "UPDATE users SET " . implode(", ", $updateFields) . " WHERE id = ?";
    
    // ✅ Debug: บันทึก query ที่จะทำงาน
    file_put_contents("debug_log.txt", "Query: " . $query . "\n", FILE_APPEND);
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $user_id);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode([
                "status" => "success", 
                "message" => "โปรไฟล์อัปเดตเรียบร้อย", 
                "profile_picture" => $file_url ?? null
            ]);
        } else {
            // ข้อมูลไม่มีการเปลี่ยนแปลง แต่ถือว่าสำเร็จ
            echo json_encode([
                "status" => "success", 
                "message" => "ไม่มีข้อมูลที่เปลี่ยนแปลง"
            ]);
        }
    } else {
        // บันทึกข้อผิดพลาดจาก MySQL
        file_put_contents("debug_log.txt", "Error: " . $stmt->error . "\n", FILE_APPEND);
        echo json_encode([
            "status" => "error", 
            "message" => "ไม่สามารถอัปเดตฐานข้อมูล: " . $stmt->error
        ]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "ไม่มีข้อมูลใหม่ที่ต้องอัปเดต"]);
}

$stmt->close();
$conn->close();
?>