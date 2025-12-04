<?php
include 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = $_POST['user_id'];
    $post_id = $_POST['post_id'];

    $check_like = "SELECT * FROM likes WHERE user_id='$user_id' AND post_id='$post_id'";
    $result = $conn->query($check_like);

    if ($result->num_rows > 0) {
        $delete_like = "DELETE FROM likes WHERE user_id='$user_id' AND post_id='$post_id'";
        if ($conn->query($delete_like) === TRUE) {
            echo json_encode(["status" => "success", "message" => "ยกเลิกไลค์"]);
        }
    } else {
        $insert_like = "INSERT INTO likes (user_id, post_id) VALUES ('$user_id', '$post_id')";
        if ($conn->query($insert_like) === TRUE) {
            // ส่งแจ้งเตือนให้เจ้าของโพสต์
            $post_owner_query = "SELECT user_id FROM posts WHERE id='$post_id'";
            $post_owner_result = $conn->query($post_owner_query);
            $post_owner = $post_owner_result->fetch_assoc();
            $receiver_id = $post_owner['user_id'];

            if ($receiver_id != $user_id) {
                $notification = "INSERT INTO notifications (sender_id, receiver_id, post_id, type, message) VALUES ('$user_id', '$receiver_id', '$post_id', 'like', 'มีคนกดไลค์โพสต์ของคุณ!')";
                $conn->query($notification);
            }

            echo json_encode(["status" => "success", "message" => "กดไลค์สำเร็จ"]);
        }
    }
}
?>
