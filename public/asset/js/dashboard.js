// ============================================================
// Dashboard - jQuery AJAX (admin-dashboard.html + index.html)
// ============================================================
$(document).ready(function () {

    const API_BASE = '../../api';

    // ---- Helper: Format VND currency ----
    function formatVND(amount) {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
    }

    // ---- Helper: Format date ----
    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    // ---- Helper: Get initials from name ----
    function getInitial(name) {
        if (!name) return '?';
        const parts = name.trim().split(' ');
        return parts[parts.length - 1].charAt(0).toUpperCase();
    }

    // ============================================================
    // admin-dashboard.html: Load Stats Cards
    // ============================================================
    if ($('#stat-revenue').length) {
        $.ajax({
            url: API_BASE + '/dashboard/get_stats.php',
            type: 'GET',
            dataType: 'json',
            success: function (res) {
                if (res.success) {
                    const d = res.data;
                    $('#stat-revenue').text(formatVND(d.total_revenue));
                    $('#stat-customers').text(new Intl.NumberFormat('vi-VN').format(d.active_customers));
                    $('#stat-orders').text(new Intl.NumberFormat('vi-VN').format(d.pending_orders));
                    $('#stat-tickets').text(new Intl.NumberFormat('vi-VN').format(d.open_tickets));
                }
            },
            error: function (xhr) {
                if (xhr.status === 401) {
                    window.location.href = 'login.html';
                }
            }
        });
    }

    // ============================================================
    // admin-dashboard.html: Load Top Customers Table
    // ============================================================
    if ($('#topCustomersBody').length) {
        $.ajax({
            url: API_BASE + '/dashboard/get_top_customers.php?limit=5',
            type: 'GET',
            dataType: 'json',
            success: function (res) {
                if (res.success && res.data.length > 0) {
                    let html = '';
                    const bgColors = [
                        'bg-primary-fixed text-primary-fixed-dim',
                        'bg-secondary-fixed text-secondary-fixed-dim',
                        'bg-tertiary-fixed text-tertiary-fixed-dim',
                        'bg-primary-fixed text-primary-fixed-dim',
                        'bg-secondary-fixed text-secondary-fixed-dim',
                    ];
                    res.data.forEach(function (c, i) {
                        const colorClass = bgColors[i % bgColors.length];
                        html += `
                        <tr class="hover:bg-surface-container-low transition-colors group">
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-full ${colorClass} flex items-center justify-center font-h3 font-bold">
                                        ${getInitial(c.full_name)}
                                    </div>
                                    <div>
                                        <div class="font-label-md text-label-md text-on-surface">${c.full_name}</div>
                                        <div class="font-body-sm text-body-sm text-on-surface-variant">${c.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4 font-data-mono text-data-mono text-on-surface text-right">${formatVND(c.total_spent)}</td>
                            <td class="px-6 py-4 font-body-sm text-body-sm text-on-surface-variant">${formatDate(c.last_purchase)}</td>
                            <td class="px-6 py-4">
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-[#D1FAE5] text-[#065F46]">
                                    Hoàn thành
                                </span>
                            </td>
                            <td class="px-6 py-4 text-right">
                                <button class="p-1.5 text-secondary hover:bg-surface-variant rounded-DEFAULT transition-colors opacity-0 group-hover:opacity-100">
                                    <span class="material-symbols-outlined text-sm">more_vert</span>
                                </button>
                            </td>
                        </tr>`;
                    });
                    $('#topCustomersBody').html(html);
                }
            }
        });
    }

    // ============================================================
    // index.html: Load VIP Leaderboard Cards
    // ============================================================
    if ($('#vipGrid').length) {
        $.ajax({
            url: API_BASE + '/dashboard/get_top_customers.php?limit=6',
            type: 'GET',
            dataType: 'json',
            success: function (res) {
                if (res.success && res.data.length > 0) {
                    let html = '';
                    const gradients = [
                        'from-yellow-400 to-yellow-600',
                        'from-gray-300 to-gray-500',
                        'from-amber-700 to-amber-900',
                        '', '', ''
                    ];
                    res.data.forEach(function (c, i) {
                        const rank = i + 1;
                        const gradient = gradients[i] || '';
                        const topBar = gradient 
                            ? `<div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${gradient}"></div>` 
                            : '';
                        const badge = rank <= 3 
                            ? `<div class="absolute -bottom-1 -right-1 bg-surface-container-lowest rounded-full p-0.5">
                                    <span class="material-symbols-outlined text-yellow-500 text-sm" style="font-variation-settings: 'FILL' 1;">workspace_premium</span>
                               </div>` 
                            : '';
                        const avatarUrl = c.avatar_url || '';
                        const avatarContent = avatarUrl 
                            ? `<img alt="Profile" class="w-full h-full object-cover" src="${avatarUrl}"/>` 
                            : `<span class="text-h3 font-h3 text-on-surface-variant">${getInitial(c.full_name)}</span>`;
                        const borderClass = rank <= 3 ? 'border-2' : 'border';
                        const spentColor = rank <= 3 ? 'text-primary font-bold' : 'text-on-surface';

                        html += `
                        <div class="bg-surface-container-lowest border border-surface-variant rounded-xl p-6 shadow-sm hover:bg-surface-container-low transition-colors relative overflow-hidden group">
                            ${topBar}
                            <div class="flex items-start justify-between mb-4">
                                <div class="flex items-center gap-4">
                                    <div class="w-16 h-16 rounded-full overflow-hidden ${borderClass} border-surface-variant flex-shrink-0 relative flex items-center justify-center bg-surface-dim">
                                        ${avatarContent}
                                        ${badge}
                                    </div>
                                    <div>
                                        <h3 class="text-h3 font-h3 text-on-surface line-clamp-1">${c.full_name}</h3>
                                        <p class="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Rank #${rank}</p>
                                    </div>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-surface-variant">
                                <div>
                                    <p class="text-label-sm font-label-sm text-on-surface-variant mb-1">Total Orders</p>
                                    <p class="text-data-mono font-data-mono text-on-surface">${new Intl.NumberFormat('vi-VN').format(c.total_orders)}</p>
                                </div>
                                <div class="text-right">
                                    <p class="text-label-sm font-label-sm text-on-surface-variant mb-1">Total Spent</p>
                                    <p class="text-data-mono font-data-mono ${spentColor}">${formatVND(c.total_spent)}</p>
                                </div>
                            </div>
                        </div>`;
                    });
                    $('#vipGrid').html(html);
                }
            }
        });
    }
});
