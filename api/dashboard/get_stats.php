<?php
// ============================================================
// Dashboard Stats API - GET
// Returns: total revenue, active customers, pending orders, open tickets
// ============================================================
require_once __DIR__ . '/../../config/db_connect.php';
require_once __DIR__ . '/../auth/check_session.php';

try {
    // Total revenue from completed payments
    $stmt = $pdo->query("SELECT COALESCE(SUM(amount), 0) as total_revenue FROM payments WHERE status = 'COMPLETED'");
    $totalRevenue = $stmt->fetch()['total_revenue'];

    // Active customers count
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM users WHERE role = 'USER'");
    $activeCustomers = $stmt->fetch()['count'];

    // Pending orders count
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'");
    $pendingOrders = $stmt->fetch()['count'];

    // Open support tickets count
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM support_tickets WHERE parent_id IS NULL AND status != 'RESOLVED'");
    $openTickets = $stmt->fetch()['count'];

    echo json_encode([
        'success' => true,
        'data'    => [
            'total_revenue'    => (float) $totalRevenue,
            'active_customers' => (int) $activeCustomers,
            'pending_orders'   => (int) $pendingOrders,
            'open_tickets'     => (int) $openTickets,
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}
?>
