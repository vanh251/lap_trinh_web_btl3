// ============================================================
// Payment Management - jQuery AJAX
// ============================================================
$(document).ready(function () {
    const API_BASE = '../../api';

    function formatVND(a) { return new Intl.NumberFormat('vi-VN').format(a) + ' ₫'; }
    function formatDate(s) {
        if (!s) return '-';
        const d = new Date(s);
        return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'})+', '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
    }
    function badge(st) {
        const s = (st||'').toUpperCase();
        if (s==='COMPLETED') return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-secondary-container text-on-secondary-container"><span class="w-1.5 h-1.5 rounded-full bg-on-secondary-container mr-1.5"></span>Completed</span>';
        if (s==='PENDING') return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-surface-variant text-on-surface-variant border border-outline-variant"><span class="w-1.5 h-1.5 rounded-full bg-outline mr-1.5"></span>Pending</span>';
        if (s==='FAILED') return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-error-container text-on-error-container"><span class="w-1.5 h-1.5 rounded-full bg-error mr-1.5"></span>Failed</span>';
        return '<span>'+s+'</span>';
    }

    function loadPayments() {
        $.ajax({
            url: API_BASE+'/payments/get_payments.php',
            data:{status:$('#statusFilter').val(),method:$('#methodFilter').val(),search:$('#paymentSearch').val().trim()},
            dataType:'json',
            success:function(r){
                if(!r.success) return;
                let h='';
                if(!r.data.length) h='<tr><td colspan="8" class="p-8 text-center text-on-surface-variant">Không có dữ liệu.</td></tr>';
                else r.data.forEach(function(p){
                    h+='<tr class="hover:bg-surface-container-low transition-colors group">';
                    h+='<td class="p-4 font-data-mono text-data-mono text-on-surface">ORD-'+String(p.id).padStart(4,'0')+'</td>';
                    h+='<td class="p-4 font-body-sm text-body-sm text-on-surface font-medium">'+(p.customer_name||'')+'</td>';
                    h+='<td class="p-4 font-data-mono text-data-mono text-on-surface text-right">'+formatVND(p.total_amount)+'</td>';
                    h+='<td class="p-4 font-body-sm text-body-sm text-on-surface-variant">'+(p.payment_method||'-')+'</td>';
                    h+='<td class="p-4">'+badge(p.payment_status)+'</td>';
                    h+='<td class="p-4 font-data-mono text-data-mono text-on-surface-variant text-xs">'+(p.transaction_id||'-')+'</td>';
                    h+='<td class="p-4 font-body-sm text-body-sm text-on-surface-variant">'+formatDate(p.created_at)+'</td>';
                    h+='<td class="p-4 text-right"><button class="text-on-surface-variant hover:text-primary transition-colors"><span class="material-symbols-outlined text-sm">more_vert</span></button></td>';
                    h+='</tr>';
                });
                $('#paymentTableBody').html(h);
                $('#paymentPaginationInfo').text('Showing 1 to '+r.data.length+' of '+r.total+' entries');
            },
            error:function(x){if(x.status===401)window.location.href='login.html';}
        });
    }

    $('#statusFilter,#methodFilter').on('change',loadPayments);
    let t; $('#paymentSearch').on('keyup',function(){clearTimeout(t);t=setTimeout(loadPayments,350);});
    loadPayments();
});
