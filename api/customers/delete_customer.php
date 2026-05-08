<?php
// ============================================================
// Delete Customer API - POST
// Deletes a user with role='USER'
// ============================================================
require_once __DIR__ . '/../../config/db_connect.php';
require_once __DIR__ . '/../auth/check_session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$id = (int) ($_POST['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'ID khách hàng không hợp lệ.']);
    exit;
}

try {
    $stmt = $pdo->prepare("DELETE FROM users WHERE id = :id AND role = 'USER'");
    $stmt->execute([':id' => $id]);

    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Xóa khách hàng thành công!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Không tìm thấy khách hàng.']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}
?>
