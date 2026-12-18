// =========================================================================
// BLACKSTONE DTF STUDIO - DEDICATED ORDER PROCESSING & DUAL WHATSAPP (order.js)
// Generates one identical order invoice message for both User & Admin WhatsApp
// =========================================================================

let currentOrderId = 'BS-' + Math.floor(100000 + Math.random() * 900000);

function normalizeWhatsAppNumber(raw) {
    const digits = (raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 10) return '91' + digits;
    if (digits.length === 11 && digits.startsWith('0')) return '91' + digits.slice(1);
    return digits;
}

function getNormalizedAdminWhatsApp() {
    return normalizeWhatsAppNumber(ownerWhatsApp || '9876543210');
}

function getNormalizedUserWhatsApp() {
    const raw = document.getElementById('ord-cust-phone')?.value.trim() || '';
    return normalizeWhatsAppNumber(raw);
}

function updateOrderPageQty(cartItemId, delta) {
    updateCartItemQty(cartItemId, delta);
    renderOrderPage();
}

function removeOrderPageItem(cartItemId) {
    removeCartItem(cartItemId);
    renderOrderPage();
}

function clearOrderCart() {
    if (cart.length === 0) return;
    cart = [];
    saveAndRefreshCart();
    renderOrderPage();
    showToast('Order cart cleared.');
}

function renderOrderPage() {
    const listEl = document.getElementById('order-items-list');
    const qtyEl = document.getElementById('order-page-qty');
    const totalEl = document.getElementById('order-grand-total');
    const idBadgeEl = document.getElementById('order-id-badge');

    if (idBadgeEl) idBadgeEl.textContent = currentOrderId;

    let totalQty = 0;
    let grandTotal = 0;
    cart.forEach(item => {
        totalQty += item.qty || 1;
        grandTotal += (Number(item.price) || 0) * (item.qty || 1);
    });

    if (qtyEl) qtyEl.textContent = totalQty;
    if (totalEl) totalEl.textContent = `₹${grandTotal}`;

    if (listEl) {
        if (cart.length === 0) {
            listEl.innerHTML = `
                <div class="chrome-surface rounded-2xl p-8 text-center space-y-3">
                    <div class="w-12 h-12 rounded-full bg-[#011016] border border-white/15 text-[#FDBE9A] mx-auto flex items-center justify-center text-xl">
                        <i class="fa-solid fa-bag-shopping"></i>
                    </div>
                    <h3 class="text-sm font-bold text-[#F2F5F6]">Your Order Cart is Empty</h3>
                    <p class="text-xs text-[#F2F5F6]/65">Select a DTF sticker and quantity from the catalog to process your order.</p>
                    <a href="index.html" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-chrome-primary text-xs font-black">
                        <i class="fa-solid fa-store"></i> Browse DTF Stickers
                    </a>
                </div>
            `;
        } else {
            listEl.innerHTML = cart.map((item, idx) => {
                const lineTotal = (Number(item.price) || 0) * (item.qty || 1);
                const prod = !item.isCustom ? dtfProducts.find(p => p.id === item.productId) : null;
                const media = prod ? getResolvedProductMedia(prod) : { imageUrl: '' };

                return `
                    <div class="chrome-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div class="flex items-start gap-3.5 min-w-0">
                            <div class="w-16 h-16 rounded-xl checkerboard-dark border border-white/14 flex items-center justify-center shrink-0 overflow-hidden p-1">
                                ${media.imageUrl
                                    ? `<img src="${media.imageUrl}" alt="${item.name}" class="max-h-full max-w-full object-contain rounded">`
                                    : (prod && prod.svgGraphic ? `<div class="scale-50">${prod.svgGraphic}</div>` : `<i class="fa-solid fa-shirt text-[#0CD56F] text-xl"></i>`)
                                }
                            </div>
                            <div class="min-w-0 space-y-1">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded ${item.isCustom ? 'badge-chrome-peach' : 'badge-chrome-emerald'}">
                                        ${item.isCustom ? 'Custom Cloth' : 'DTF Sticker'}
                                    </span>
                                    <span class="text-[11px] font-mono text-[#F2F5F6]/60">#${idx + 1}</span>
                                </div>
                                <h4 class="font-bold text-sm text-[#F2F5F6] leading-snug">${item.name}</h4>
                                <div class="text-[11px] text-[#F2F5F6]/70 space-y-0.5">
                                    <div>Size: <strong class="text-[#F2F5F6]">${item.dimension}</strong> • Ink: <strong class="text-[#FDBE9A]">${item.paint}</strong></div>
                                    ${item.isCustom ? `
                                        <div>Cloth: <strong class="text-[#F2F5F6]">${item.garmentColor} (${item.placement})</strong> | Name: <strong class="text-[#0CD56F]">${item.customName}</strong> | No: <strong class="text-[#FDBE9A]">${item.customNumber}</strong></div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                            <div class="text-right">
                                <div class="text-[11px] text-[#F2F5F6]/60">₹${item.price} × ${item.qty}</div>
                                <div class="text-base font-black text-[#0CD56F]">₹${lineTotal}</div>
                            </div>
                            <div class="flex items-center gap-2">
                                <div class="flex items-center bg-[#011016] border border-white/15 rounded-lg p-0.5">
                                    <button type="button" onclick="updateOrderPageQty('${item.cartItemId}', -1)" class="w-7 h-7 rounded hover:bg-[#0A222B] text-xs font-bold text-[#F2F5F6]">-</button>
                                    <span class="w-7 text-center text-xs font-bold text-[#F2F5F6]">${item.qty}</span>
                                    <button type="button" onclick="updateOrderPageQty('${item.cartItemId}', 1)" class="w-7 h-7 rounded hover:bg-[#0A222B] text-xs font-bold text-[#F2F5F6]">+</button>
                                </div>
                                <button type="button" onclick="removeOrderPageItem('${item.cartItemId}')" class="w-7 h-7 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 flex items-center justify-center text-xs transition" title="Remove Item">
                                    <i class="fa-solid fa-trash-can"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    refreshSharedOrderMessage();
}

function buildSharedOrderMessage() {
    const custName = document.getElementById('ord-cust-name')?.value.trim() || 'Customer';
    const custPhone = document.getElementById('ord-cust-phone')?.value.trim() || 'Not Provided';
    const custPin = document.getElementById('ord-cust-pincode')?.value.trim() || 'N/A';
    const custAddr = document.getElementById('ord-cust-address')?.value.trim() || 'N/A';
    const payMode = document.getElementById('ord-payment-mode')?.value || 'UPI / QR Code on WhatsApp';
    const extraNotes = document.getElementById('ord-cust-notes')?.value.trim() || '';
    const adminWa = getNormalizedAdminWhatsApp();
    const userWa = getNormalizedUserWhatsApp();

    let msg = `*BLACKSTONE DTF STUDIO - ORDER CONFIRMATION*\n`;
    msg += `*Order ID:* ${currentOrderId}\n`;
    msg += `*Date:* ${new Date().toLocaleString('en-IN')}\n`;
    msg += `----------------------------------\n`;
    msg += `*CUSTOMER & ADMIN COPY (SAME DETAILS)*\n`;
    msg += `*Customer Name:* ${custName}\n`;
    msg += `*User WhatsApp:* ${userWa ? '+' + userWa : custPhone}\n`;
    msg += `*Admin WhatsApp:* +${adminWa}\n`;
    msg += `*Delivery Address:* ${custAddr} (Pin: ${custPin})\n`;
    msg += `*Payment Mode:* ${payMode}\n`;
    if (extraNotes) msg += `*Notes:* ${extraNotes}\n`;
    msg += `----------------------------------\n`;
    msg += `*ORDER ITEMS & PRICE BREAKDOWN:*\n\n`;

    let grandTotal = 0;
    let totalPieces = 0;

    if (cart.length === 0) {
        msg += `(No items in cart yet)\n\n`;
    } else {
        cart.forEach((item, index) => {
            const qty = item.qty || 1;
            const unitPrice = Number(item.price) || 0;
            const subTotal = unitPrice * qty;
            grandTotal += subTotal;
            totalPieces += qty;

            msg += `*${index + 1}. ${item.name}*\n`;
            msg += `   • Size: ${item.dimension}\n`;
            msg += `   • Paint/Ink: ${item.paint}\n`;
            if (item.isCustom) {
                msg += `   • Cloth: ${item.garmentColor} (${item.placement})\n`;
                msg += `   • Name/Text: ${item.customName} | Number: ${item.customNumber}\n`;
                msg += `   • Logo File: ${item.logoFileName}\n`;
            }
            msg += `   • Qty & Price: ${qty} pcs x ₹${unitPrice} = *₹${subTotal}*\n\n`;
        });
    }

    msg += `----------------------------------\n`;
    msg += `*Total Pieces:* ${totalPieces} pcs\n`;
    msg += `*GRAND TOTAL PRICE: ₹${grandTotal}*\n`;
    msg += `----------------------------------\n`;
    msg += `Both User and Admin have this identical order summary to proceed further with payment & dispatch.`;
    return msg;
}

function refreshSharedOrderMessage() {
    const adminWa = getNormalizedAdminWhatsApp();
    const userWa = getNormalizedUserWhatsApp();
    const msg = buildSharedOrderMessage();
    const encoded = encodeURIComponent(msg);

    const adminLbl = document.getElementById('order-admin-wa-label');
    if (adminLbl) adminLbl.textContent = `+${adminWa}`;
    const userLbl = document.getElementById('order-user-wa-label');
    if (userLbl) userLbl.textContent = userWa ? `+${userWa}` : 'Enter number';

    const box = document.getElementById('shared-order-message-box');
    if (box) box.textContent = msg;

    const adminBtn = document.getElementById('send-admin-wa-btn');
    if (adminBtn) adminBtn.href = `https://wa.me/${adminWa}?text=${encoded}`;

    const userBtn = document.getElementById('send-user-wa-btn');
    if (userBtn) userBtn.href = userWa ? `https://wa.me/${userWa}?text=${encoded}` : '#';
}

function validateOrderReady() {
    if (cart.length === 0) {
        showToast('Your order cart is empty! Add a sticker first.');
        return false;
    }
    const custName = document.getElementById('ord-cust-name')?.value.trim();
    const userWa = getNormalizedUserWhatsApp();
    if (!custName) {
        showToast('Please enter Customer Full Name.');
        document.getElementById('ord-cust-name')?.focus();
        return false;
    }
    if (!userWa || userWa.length < 10) {
        showToast('Please enter a valid 10-digit User WhatsApp number.');
        document.getElementById('ord-cust-phone')?.focus();
        return false;
    }
    return true;
}

async function recordOrderToCloud() {
    const custName = document.getElementById('ord-cust-name')?.value.trim() || 'Customer';
    const custPhone = document.getElementById('ord-cust-phone')?.value.trim() || '';
    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.qty || 1), 0);
    const summary = cart.map(i => `${i.qty}x ${i.name} (${i.dimension})`).join('; ');

    if (typeof sendOrderToSupabase === 'function') {
        await sendOrderToSupabase({
            customerName: custName,
            phone: custPhone,
            orderType: cart.some(i => i.isCustom) ? 'Custom Apparel' : 'DTF Stickers',
            summary: `${currentOrderId}: ${summary}`,
            total: total
        });
    }
}

async function handleProcessOrderSubmit(event) {
    if (event) event.preventDefault();
    if (!validateOrderReady()) return;

    refreshSharedOrderMessage();
    const msg = buildSharedOrderMessage();
    const encoded = encodeURIComponent(msg);
    const adminWa = getNormalizedAdminWhatsApp();
    const userWa = getNormalizedUserWhatsApp();

    const adminUrl = `https://wa.me/${adminWa}?text=${encoded}`;
    const userUrl = `https://wa.me/${userWa}?text=${encoded}`;

    const statusBanner = document.getElementById('order-sync-status');
    if (statusBanner) statusBanner.classList.remove('hidden');

    // Open both WhatsApp windows inside direct click gesture (Admin + User with identical message)
    const adminWin = window.open(adminUrl, '_blank', 'noopener,noreferrer');
    const userWin = window.open(userUrl, '_blank', 'noopener,noreferrer');

    await recordOrderToCloud();

    if (adminWin && userWin) {
        showToast('Order message opened for both Admin & User WhatsApp!');
    } else {
        showToast('Admin WhatsApp opened! Click "Send to User" if popup blocked.');
    }
}

function triggerSingleWhatsApp(target) {
    if (!validateOrderReady()) return false;
    refreshSharedOrderMessage();
    if (target === 'user' && !getNormalizedUserWhatsApp()) return false;
    recordOrderToCloud();
    return true;
}

function copySharedOrderMessage() {
    const msg = document.getElementById('shared-order-message-box')?.textContent || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(() => showToast('Order message copied for User & Admin!'));
    } else {
        const tmp = document.createElement('textarea');
        tmp.value = msg;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        showToast('Order message copied for User & Admin!');
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadAllMediaFromIDB();
    if (typeof fetchSupabaseProducts === 'function') {
        try {
            const cloudProducts = await fetchSupabaseProducts();
            if (cloudProducts && cloudProducts.length > 0) {
                cloudProducts.forEach(cp => {
                    const idx = dtfProducts.findIndex(p => p.id === cp.id);
                    if (idx > -1) {
                        dtfProducts[idx] = Object.assign({}, dtfProducts[idx], cp, {
                            externalImageUrl: cp.externalImageUrl || dtfProducts[idx].externalImageUrl || '',
                            imageDataUrl: cp.imageDataUrl || dtfProducts[idx].imageDataUrl || ''
                        });
                    } else {
                        dtfProducts.unshift(cp);
                    }
                });
            }
        } catch (e) {}
    }
    renderOrderPage();
});
