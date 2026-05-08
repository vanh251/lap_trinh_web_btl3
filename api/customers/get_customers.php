<?php
// ============================================================
// Get Customers API - GET
// Returns all users with role='USER', supports search
// ============================================================
require_once __DIR__ . '/../../config/db_connect.php';
require_once __DIR__ . '/../auth/check_session.php';

$search = trim($_GET['search'] ?? '');

try {
    if (!empty($search)) {
        $stmt = $pdo->prepare("
            SELECT id, full_name, email, phone, address, avatar_url, role, created_at 
            FROM users 
            WHERE role = 'USER' 
              AND (full_name LIKE :search OR email LIKE :search2 OR phone LIKE :search3)
            ORDER BY created_at DESC
        ");
        $searchTerm = "%{$search}%";
        $stmt->execute([
            ':search'  => $searchTerm,
            ':search2' => $searchTerm,
            ':search3' => $searchTerm,
        ]);
    } else {
        $stmt = $pdo->query("
            SELECT id, full_name, email, phone, address, avatar_url, role, created_at 
            FROM users 
            WHERE role = 'USER' 
            ORDER BY created_at DESC
        ");
    }

    $customers = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'data'    => $customers,
        'total'   => count($customers)
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}
?>
