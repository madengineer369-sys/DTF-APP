// =========================================================================
// BLACKSTONE DTF STUDIO - ADMIN PORTAL & STICKER UPLOAD (admin.js)
// =========================================================================

let adminTempImageDataUrl = '';
let adminTempImage2DataUrl = '';
let adminActivePreviewTab = 'image';

/** Compress an uploaded image file to a lightweight WebP/PNG data URL. */
function compressImageFileToDataUrl(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const maxDim = 640;
                let w = img.width;
                let h = img.height;
                if (w > maxDim || h > maxDim) {
                    if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
                    else { w = Math.round(w * (maxDim / h)); h = maxDim; }
                }
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, w, h);
                let encoded = canvas.toDataURL('image/webp', 0.86);
                if (!encoded.startsWith('data:image/webp') || encoded.length > 260000) {
                    const pngUrl = canvas.toDataURL('image/png', 0.88);
                    encoded = (pngUrl.length < encoded.length || !encoded.startsWith('data:image/webp')) ? pngUrl : encoded;
                }
                resolve(encoded);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function handleAdminImageSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    const nameEl = document.getElementById('admin-img-filename');
    if (nameEl) nameEl.textContent = file.name;

    adminTempImageDataUrl = await compressImageFileToDataUrl(file);
    switchAdminPreviewMedia('image');
    updateAdminLivePreview();
    showToast('Primary Image (Image 1) ready for preview!');
}

async function handleAdminImage2Select(event) {
    const file = event.target.files[0];
    if (!file) return;
    const nameEl = document.getElementById('admin-img2-filename');
    if (nameEl) nameEl.textContent = file.name;

    adminTempImage2DataUrl = await compressImageFileToDataUrl(file);
    switchAdminPreviewMedia('image2');
    updateAdminLivePreview();
    showToast('Second Image (Image 2) ready for preview!');
}

function switchAdminPreviewMedia(mode) {
    adminActivePreviewTab = mode === 'image2' ? 'image2' : 'image';
    const tabImg = document.getElementById('adm-prev-tab-img');
    const tabImg2 = document.getElementById('adm-prev-tab-img2');
    const imgEl = document.getElementById('adm-prev-img-el');
    const img2El = document.getElementById('adm-prev-img2-el');
    const placeholder = document.getElementById('adm-prev-placeholder');
    const placeholderText = document.getElementById('adm-prev-placeholder-text');

    if (!tabImg || !tabImg2 || !imgEl || !img2El || !placeholder) return;

    if (adminActivePreviewTab === 'image2') {
        tabImg2.className = 'px-2.5 py-1 rounded btn-chrome-secondary font-black';
        tabImg.className = 'px-2.5 py-1 rounded text-[#F2F5F6]/70 hover:text-[#F2F5F6] font-semibold';
        imgEl.classList.add('hidden');
        const url2Input = document.getElementById('admin-img2-url')?.value.trim() || '';
        const activeImg2 = adminTempImage2DataUrl || url2Input;
        if (activeImg2) {
            img2El.src = activeImg2;
            img2El.classList.remove('hidden');
            placeholder.classList.add('hidden');
        } else {
            img2El.classList.add('hidden');
            placeholder.classList.remove('hidden');
            if (placeholderText) placeholderText.textContent = 'Upload Image 2 to preview';
        }
    } else {
        tabImg.className = 'px-2.5 py-1 rounded btn-chrome-primary font-black';
        tabImg2.className = 'px-2.5 py-1 rounded text-[#F2F5F6]/70 hover:text-[#F2F5F6] font-semibold';
        img2El.classList.add('hidden');
        const urlInput = document.getElementById('admin-img-url')?.value.trim() || '';
        const activeImg = adminTempImageDataUrl || urlInput;
        if (activeImg) {
            imgEl.src = activeImg;
            imgEl.classList.remove('hidden');
            placeholder.classList.add('hidden');
        } else {
            imgEl.classList.add('hidden');
            placeholder.classList.remove('hidden');
            if (placeholderText) placeholderText.textContent = 'Upload Image 1 to preview';
        }
    }
}

function updateAdminLivePreview() {
    const title = document.getElementById('admin-title')?.value.trim() || 'Your Sticker Title';
    const category = document.getElementById('admin-category')?.value || 'Streetwear';
    const dim = document.getElementById('admin-dimension')?.value.trim() || '8 x 10 inch';
    const paint = document.getElementById('admin-paint')?.value.trim() || 'Matte CMYK+White Ink';
    const price = document.getElementById('admin-price')?.value || '99';
    const badge = document.getElementById('admin-badge')?.value.trim() || 'New Arrival';

    const titleEl = document.getElementById('adm-prev-title');
    if (titleEl) titleEl.textContent = title;
    const catEl = document.getElementById('adm-prev-cat');
    if (catEl) catEl.textContent = category;
    const dimEl = document.getElementById('adm-prev-dim');
    if (dimEl) dimEl.textContent = dim;
    const paintEl = document.getElementById('adm-prev-paint');
    if (paintEl) paintEl.textContent = paint;
    const priceEl = document.getElementById('adm-prev-price');
    if (priceEl) priceEl.textContent = `₹${price}`;
    const badgeEl = document.getElementById('adm-prev-badge');
    if (badgeEl) badgeEl.textContent = badge;

    switchAdminPreviewMedia(adminActivePreviewTab);
}

async function handleAdminPublishSticker(event) {
    event.preventDefault();
    const title = document.getElementById('admin-title')?.value.trim();
    const category = document.getElementById('admin-category')?.value;
    const dimension = document.getElementById('admin-dimension')?.value.trim();
    const paint = document.getElementById('admin-paint')?.value.trim();
    const price = parseInt(document.getElementById('admin-price')?.value || '99', 10);
    const badge = document.getElementById('admin-badge')?.value.trim() || 'New Arrival';
    const imgUrlInput = document.getElementById('admin-img-url')?.value.trim() || '';
    const img2UrlInput = document.getElementById('admin-img2-url')?.value.trim() || '';

    const finalImage = adminTempImageDataUrl || imgUrlInput;
    const finalImage2 = adminTempImage2DataUrl || img2UrlInput;
    if (!finalImage) {
        showToast('Please upload Primary Image (Image 1) or enter an Image URL first!');
        return;
    }

    const newId = 'DTF-' + Date.now();
    showToast('Publishing sticker & syncing media...');

    let cloudMedia = { imageUrl: '', image2Url: '' };
    if (typeof uploadMediaToSupabaseStorage === 'function') {
        cloudMedia = await uploadMediaToSupabaseStorage(newId, adminTempImageDataUrl, adminTempImage2DataUrl);
    }

    const resolvedImgUrl = cloudMedia.imageUrl || imgUrlInput || finalImage;
    const resolvedImg2Url = cloudMedia.image2Url || img2UrlInput || finalImage2 || '';

    await saveMediaToIDB(newId, finalImage, finalImage2);
    memoryMediaUrls[newId] = {
        imageUrl: finalImage,
        image2Url: finalImage2 || '',
        videoUrl: ''
    };

    const newProduct = {
        id: newId,
        name: title,
        category: category,
        dimension: dimension,
        paint: paint,
        price: price,
        badge: badge,
        externalImageUrl: resolvedImgUrl,
        imageDataUrl: finalImage.startsWith('data:') ? finalImage : '',
        externalImage2Url: resolvedImg2Url,
        image2DataUrl: finalImage2 && finalImage2.startsWith('data:') ? finalImage2 : '',
        hasSecondImage: Boolean(finalImage2)
    };

    dtfProducts.unshift(newProduct);
    saveCatalogToStorage();

    if (typeof syncProductToSupabase === 'function') {
        await syncProductToSupabase(newProduct);
    }

    resetAdminUploadForm();
    renderAdminInventoryTable();
    showToast(`Published "${title}"! Reflecting on Storefront...`);
    setTimeout(() => {
        window.location.href = `index.html?published=${encodeURIComponent(newId)}`;
    }, 900);
}

function resetAdminUploadForm() {
    const form = document.getElementById('admin-upload-form');
    if (form) form.reset();
    adminTempImageDataUrl = '';
    adminTempImage2DataUrl = '';
    adminActivePreviewTab = 'image';

    const imgName = document.getElementById('admin-img-filename');
    if (imgName) imgName.textContent = 'Click to Choose Image 1';
    const img2Name = document.getElementById('admin-img2-filename');
    if (img2Name) img2Name.textContent = 'Click to Choose Image 2';
    const imgEl = document.getElementById('adm-prev-img-el');
    if (imgEl) imgEl.classList.add('hidden');
    const img2El = document.getElementById('adm-prev-img2-el');
    if (img2El) img2El.classList.add('hidden');
    const placeholder = document.getElementById('adm-prev-placeholder');
    if (placeholder) placeholder.classList.remove('hidden');

    switchAdminPreviewMedia('image');
    updateAdminLivePreview();
}

function renderAdminInventoryTable() {
    const tbody = document.getElementById('admin-inventory-tbody');
    const countEl = document.getElementById('admin-total-count');
    if (countEl) countEl.textContent = dtfProducts.length;
    if (!tbody) return;

    tbody.innerHTML = dtfProducts.map(item => {
        const media = getResolvedProductMedia(item);
        return `
            <tr class="hover:bg-[#0A222B]/60 transition">
                <td class="py-3 px-3">
                    <div class="flex items-center gap-2">
                        <div class="w-12 h-12 rounded-xl checkerboard-dark border border-white/15 flex items-center justify-center overflow-hidden shrink-0 p-1">
                            ${media.imageUrl
                                ? `<img src="${media.imageUrl}" class="max-h-full max-w-full object-contain rounded" alt="${item.name}">`
                                : `<div class="scale-50">${item.svgGraphic || ''}</div>`
                            }
                        </div>
                        ${media.image2Url
                            ? `<div class="w-10 h-10 rounded-lg checkerboard-dark border border-[#FDBE9A]/40 flex items-center justify-center overflow-hidden shrink-0 p-0.5"><img src="${media.image2Url}" class="max-h-full max-w-full object-contain rounded" alt="${item.name} 2"></div>`
                            : `<span class="text-[10px] text-[#F2F5F6]/50">1 Image</span>`
                        }
                    </div>
                </td>
                <td class="py-3 px-3">
                    <div class="font-bold text-[#F2F5F6]">${item.name}</div>
                    <div class="text-[11px] text-[#F2F5F6]/65">${item.category} • <span class="text-[#FDBE9A] font-semibold">${item.badge}</span></div>
                </td>
                <td class="py-3 px-3 text-xs">
                    <div class="text-[#F2F5F6]/90 font-medium">${item.dimension}</div>
                    <div class="text-[#0CD56F] text-[11px] font-semibold">${item.paint}</div>
                </td>
                <td class="py-3 px-3">
                    <div class="flex items-center gap-1">
                        <span class="text-[#0CD56F] font-black">₹</span>
                        <input type="number" value="${item.price}" onchange="adminUpdateStickerPrice('${item.id}', this.value)" class="w-20 px-2 py-1 rounded-lg bg-[#011016] border border-white/15 text-[#F2F5F6] font-black text-xs focus:border-[#0CD56F] focus:outline-none">
                    </div>
                </td>
                <td class="py-3 px-3 text-right">
                    <button onclick="adminDeleteSticker('${item.id}')" class="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 text-xs font-bold transition">
                        <i class="fa-solid fa-trash-can mr-1"></i>Delete
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function adminUpdateStickerPrice(productId, newPrice) {
    const p = dtfProducts.find(x => x.id === productId);
    if (!p) return;
    p.price = Math.max(1, parseInt(newPrice || '1', 10));
    saveCatalogToStorage();
    renderAdminInventoryTable();
    showToast(`Updated price for "${p.name}" to ₹${p.price}`);
}

async function adminDeleteSticker(productId) {
    dtfProducts = dtfProducts.filter(x => x.id !== productId);
    await deleteMediaFromIDB(productId);
    if (typeof deleteProductFromSupabase === 'function') {
        deleteProductFromSupabase(productId);
    }
    saveCatalogToStorage();
    renderAdminInventoryTable();
    showToast('Sticker removed from catalog.');
}

document.addEventListener('DOMContentLoaded', () => {
    if (!isAdminUnlocked) {
        const modal = document.getElementById('admin-pin-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            const pinInput = document.getElementById('admin-pin-input');
            if (pinInput) setTimeout(() => pinInput.focus(), 150);
        }
    }
    renderAdminInventoryTable();
    updateAdminLivePreview();
});

