<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'dbconfig.php'; // ✅ รวมไฟล์เชื่อมต่อฐานข้อมูล
header("Content-Type: application/json");

// ✅ อ่านข้อมูล JSON ที่ส่งมา
$inputJSON = file_get_contents("php://input");
$data = json_decode($inputJSON, true);

// ✅ ตรวจสอบว่ามีข้อมูลถูกต้อง
if (!isset($data['name'], $data['email'], $data['password'])) {
    die(json_encode(["status" => "error", "message" => "Invalid input", "received_data" => $data]));
}

// ✅ กรองข้อมูลให้ปลอดภัย
$name = $conn->real_escape_string($data['name']);
$email = $conn->real_escape_string($data['email']);
$password = password_hash($data['password'], PASSWORD_BCRYPT);

// ✅ ตรวจสอบว่าอีเมลนี้มีอยู่แล้วหรือไม่
$checkEmail = "SELECT id FROM users WHERE email='$email'";
$result = $conn->query($checkEmail);

if ($result->num_rows > 0) {
    die(json_encode(["status" => "error", "message" => "Email already exists"]));
}

// ✅ บันทึกข้อมูลลงฐานข้อมูล
$sql = "INSERT INTO users (name, email, password) VALUES ('$name', '$email', '$password')";

if ($conn->query($sql) === TRUE) {
    echo json_encode(["status" => "success", "message" => "User registered successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Database error: " . $conn->error]);
}

// ✅ ปิดการเชื่อมต่อฐานข้อมูล
$conn->close();
?>
