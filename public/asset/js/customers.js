// ============================================================
// Customer Management - jQuery AJAX
// ============================================================
$(document).ready(function () {

    const API_BASE = '../../api';
    let debounceTimer;

    // ---- Helper: Format date ----
    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    // ============================================================
    // Load Customers into Table
    // ============================================================
    function loadCustomers(search) {
        const url = search 
            ? API_BASE + '/customers/get_customers.php?search=' + encodeURIComponent(search)
            : API_BASE + '/customers/get_customers.php';

        $.ajax({
            url: url,
            type: 'GET',
            dataType: 'json',
            success: function (res) {
                if (res.success) {
                    renderTable(res.data);
                    // Update pagination text
                    $('#paginationInfo').text(`Showing 1 to ${res.data.length} of ${res.total} entries`);
                }
            },
            error: function (xhr) {
                if (xhr.status === 401) {
                    window.location.href = 'login.html';
                }
            }
        });
    }

    function renderTable(customers) {
        let html = '';
        if (customers.length === 0) {
            html = `<tr><td colspan="8" class="py-8 text-center text-on-surface-variant font-body-sm text-body-sm">Không tìm thấy khách hàng nào.</td></tr>`;
        } else {
            customers.forEach(function (c) {
                const roleClass = c.role === 'ADMIN' 
                    ? 'bg-primary-container text-on-primary-container' 
                    : 'bg-secondary-container text-on-secondary-container';
                const roleLabel = c.role === 'ADMIN' ? 'Admin' : 'Customer';
                html += `
                <tr class="hover:bg-surface-container-low/50 transition-colors group" data-id="${c.id}">
                    <td class="py-3 px-4 font-data-mono text-data-mono text-secondary">#CUS-${String(c.id).padStart(3, '0')}</td>
                    <td class="py-3 px-4 font-body-sm text-body-sm text-on-surface font-medium">${c.full_name || ''}</td>
                    <td class="py-3 px-4 font-body-sm text-body-sm text-secondary">${c.email || ''}</td>
                    <td class="py-3 px-4 font-data-mono text-data-mono text-secondary">${c.phone || ''}</td>
                    <td class="py-3 px-4 font-body-sm text-body-sm text-secondary">${c.address || ''}</td>
                    <td class="py-3 px-4">
                        <span class="inline-flex items-center px-2 py-1 rounded-DEFAULT ${roleClass} font-label-sm text-label-sm">${roleLabel}</span>
                    </td>
                    <td class="py-3 px-4 font-data-mono text-data-mono text-secondary text-right">${formatDate(c.created_at)}</td>
                    <td class="py-3 px-4">
                        <div class="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button class="p-1.5 text-secondary hover:text-primary hover:bg-surface-variant rounded-DEFAULT transition-colors btn-history" title="View History">
                                <span class="material-symbols-outlined text-[18px]">history</span>
                            </button>
                            <button class="p-1.5 text-secondary hover:text-primary hover:bg-surface-variant rounded-DEFAULT transition-colors btn-edit" title="Edit"
                                data-id="${c.id}" data-name="${c.full_name || ''}" data-email="${c.email || ''}" data-phone="${c.phone || ''}" data-address="${c.address || ''}">
                                <span class="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button class="p-1.5 text-error hover:bg-error-container hover:text-on-error-container rounded-DEFAULT transition-colors btn-delete" title="Delete"
                                data-id="${c.id}" data-name="${c.full_name || ''}">
                                <span class="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                        </div>
                    </td>
                </tr>`;
            });
        }
        $('#customerTableBody').html(html);
    }

    // ============================================================
    // Search with Debounce
    // ============================================================
    $('#customerSearch').on('keyup', function () {
        clearTimeout(debounceTimer);
        const val = $(this).val().trim();
        debounceTimer = setTimeout(function () {
            loadCustomers(val);
        }, 350);
    });

    // ============================================================
    // Edit Customer - Open Modal
    // ============================================================
    $(document).on('click', '.btn-edit', function () {
        const btn = $(this);
        $('#editId').val(btn.data('id'));
        $('#editName').val(btn.data('name'));
        $('#editEmail').val(btn.data('email'));
        $('#editPhone').val(btn.data('phone'));
        $('#editAddress').val(btn.data('address'));
        $('#editModal').removeClass('hidden');
    });

    // Close modal
    $('#editModalClose, #editModalCancel').on('click', function () {
        $('#editModal').addClass('hidden');
    });

    // Submit edit form
    $('#editForm').on('submit', function (e) {
        e.preventDefault();
        const data = {
            id:        $('#editId').val(),
            full_name: $('#editName').val().trim(),
            email:     $('#editEmail').val().trim(),
            phone:     $('#editPhone').val().trim(),
            address:   $('#editAddress').val().trim(),
        };

        $.ajax({
            url: API_BASE + '/customers/update_customer.php',
            type: 'POST',
            data: data,
            dataType: 'json',
            success: function (res) {
                if (res.success) {
                    $('#editModal').addClass('hidden');
                    loadCustomers($('#customerSearch').val().trim());
                    showToast(res.message, 'success');
                } else {
                    showToast(res.message, 'error');
                }
            },
            error: function () {
                showToast('Có lỗi xảy ra khi cập nhật.', 'error');
            }
        });
    });

    // ============================================================
    // Delete Customer
    // ============================================================
    $(document).on('click', '.btn-delete', function () {
        const id = $(this).data('id');
        const name = $(this).data('name');
        if (!confirm(`Bạn có chắc muốn xóa khách hàng "${name}"?`)) return;

        $.ajax({
            url: API_BASE + '/customers/delete_customer.php',
            type: 'POST',
            data: { id: id },
            dataType: 'json',
            success: function (res) {
                if (res.success) {
                    loadCustomers($('#customerSearch').val().trim());
                    showToast(res.message, 'success');
                } else {
                    showToast(res.message, 'error');
                }
            },
            error: function () {
                showToast('Có lỗi xảy ra khi xóa.', 'error');
            }
        });
    });

    // ============================================================
    // Simple Toast Notification
    // ============================================================
    function showToast(message, type) {
        const bgColor = type === 'success' ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-error-container text-on-error-container';
        const $toast = $(`<div class="fixed top-20 right-6 z-[9999] px-5 py-3 rounded-lg shadow-lg ${bgColor} font-label-md text-label-md transition-all transform translate-x-full">${message}</div>`);
        $('body').append($toast);
        setTimeout(() => $toast.removeClass('translate-x-full'), 50);
        setTimeout(() => { $toast.addClass('translate-x-full'); setTimeout(() => $toast.remove(), 300); }, 3000);
    }

    // ============================================================
    // Initial Load
    // ============================================================
    loadCustomers();
});
