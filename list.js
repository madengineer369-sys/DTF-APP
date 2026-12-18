// =========================================================================
// BLACKSTONE DTF STUDIO - DTF STICKERS LISTING & CATALOG (list.js)
// =========================================================================

let currentCategory = 'All';
let globalCardBg = 'dark';
let cardQuantities = {};
let cardActiveMediaTab = {}; // productId -> 'image' | 'video'

function filterCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll('.cat-btn').forEach(btn => {
        if (btn.dataset.cat === cat) {
            btn.className = 'cat-btn px-4 py-2 rounded-xl text-xs font-black btn-chrome-primary whitespace-nowrap transition';
        } else {
            btn.className = 'cat-btn px-4 py-2 rounded-xl text-xs font-semibold bg-[#071A21]/90 text-[#F2F5F6]/80 hover:text-[#F2F5F6] hover:border-white/25 whitespace-nowrap transition border border-white/14';
        }
    });
    renderCatalog();
}

function setGlobalCardBg(mode) {
    globalCardBg = mode;
    const darkBtn = document.getElementById('bg-dark-btn');
    const lightBtn = document.getElementById('bg-light-btn');
    if (!darkBtn || !lightBtn) return;
    if (mode === 'dark') {
        darkBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-black btn-chrome-primary flex items-center gap-1.5';
        lightBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-medium text-[#F2F5F6]/70 hover:text-[#F2F5F6] flex items-center gap-1.5';
    } else {
        lightBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-black btn-chrome-secondary flex items-center gap-1.5';
        darkBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-medium text-[#F2F5F6]/70 hover:text-[#F2F5F6] flex items-center gap-1.5';
    }
    renderCatalog();
}

function changeCardQty(id, delta) {
    cardQuantities[id] = Math.max(1, (cardQuantities[id] || 1) + delta);
    const el = document.getElementById(`qty-${id}`);
    if (el) el.textContent = cardQuantities[id];
}

async function toggleCardMediaView(productId, mode) {
    cardActiveMediaTab[productId] = mode;
    const item = dtfProducts.find(x => x.id === productId);
    if (mode === 'video' && item) {
        const media = getResolvedProductMedia(item);
        if (!media.videoUrl && item.hasDemoVideo) {
            showToast('Loading DTF Peel & Press Video Preview...');
            const blob = await createSyntheticDtfDemoVideoBlob(item.name, item.paint);
            if (blob) {
                memoryMediaUrls[item.id] = memoryMediaUrls[item.id] || {};
                memoryMediaUrls[item.id].videoUrl = URL.createObjectURL(blob);
            }
        }
    }
    renderCatalog();
}

function renderCatalog() {
    const searchVal = (document.getElementById('catalog-search')?.value || '').toLowerCase();
    const grid = document.getElementById('sticker-grid');
    if (!grid) return;

    const filtered = dtfProducts.filter(item => {
        const matchesCat = currentCategory === 'All' || item.category === currentCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchVal) ||
            item.dimension.toLowerCase().includes(searchVal) ||
            item.paint.toLowerCase().includes(searchVal);
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full chrome-card rounded-2xl p-10 text-center space-y-3">
                <i class="fa-solid fa-magnifying-glass text-3xl text-[#FDBE9A]"></i>
                <h3 class="text-base font-bold text-[#F2F5F6]">No matching DTF stickers found</h3>
                <p class="text-xs text-[#F2F5F6]/70">Try clearing your search or head over to the Custom Cloth Studio to customize your own.</p>
                <a href="customdtf.html" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-chrome-primary font-black text-xs">
                    <i class="fa-solid fa-shirt"></i> Open Custom Studio
                </a>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const bgClass = globalCardBg === 'dark' ? 'checkerboard-dark' : 'checkerboard-light';
        const qty = cardQuantities[item.id] || 1;
        const media = getResolvedProductMedia(item);
        const activeMode = cardActiveMediaTab[item.id] || 'image';

        let visualContent = '';
        if (activeMode === 'image2' && media.image2Url) {
            visualContent = `
                <img src="${media.image2Url}" alt="${item.name} - View 2" loading="eager" onclick="openMediaLightbox('${item.id}', 'image2')" onerror="this.classList.add('hidden'); if(this.nextElementSibling) this.nextElementSibling.classList.remove('hidden');" class="max-h-44 max-w-full w-auto h-auto object-contain rounded drop-shadow-xl cursor-pointer group-hover:scale-105 transition-transform duration-300 relative z-[1]" />
                <div onclick="openMediaLightbox('${item.id}', 'image2')" class="hidden cursor-pointer group-hover:scale-110 transition-transform duration-300">${item.svgGraphic || '<div class=\"text-center text-xs text-[#F2F5F6]/60\"><i class=\"fa-solid fa-image text-2xl text-[#FDBE9A] block mb-1\"></i>Image 2 Ready</div>'}</div>
            `;
        } else if (activeMode === 'video' && media.videoUrl) {
            visualContent = `<video src="${media.videoUrl}" controls autoplay muted loop playsinline class="w-full h-full object-cover rounded-xl shadow-lg"></video>`;
        } else if (media.imageUrl) {
            visualContent = `
                <img src="${media.imageUrl}" alt="${item.name}" loading="eager" onclick="openMediaLightbox('${item.id}', 'image')" onerror="this.classList.add('hidden'); if(this.nextElementSibling) this.nextElementSibling.classList.remove('hidden');" class="max-h-44 max-w-full w-auto h-auto object-contain rounded drop-shadow-xl cursor-pointer group-hover:scale-105 transition-transform duration-300 relative z-[1]" />
                <div onclick="openMediaLightbox('${item.id}', 'image')" class="hidden cursor-pointer group-hover:scale-110 transition-transform duration-300">${item.svgGraphic || '<div class=\"text-center text-xs text-[#F2F5F6]/60\"><i class=\"fa-solid fa-image text-2xl text-[#0CD56F] block mb-1\"></i>Preview Ready</div>'}</div>
            `;
        } else {
            visualContent = `<div onclick="openMediaLightbox('${item.id}', 'image')" class="cursor-pointer group-hover:scale-110 transition-transform duration-300">${item.svgGraphic || '<div class=\"text-center text-xs text-[#F2F5F6]/60\"><i class=\"fa-solid fa-image text-2xl text-[#0CD56F] block mb-1\"></i>No Preview</div>'}</div>`;
        }

        return `
            <div class="chrome-card rounded-2xl flex flex-col justify-between group">
                <div>
                    <!-- Visual Sticker Preview Area (Supports Image 1 & Image 2 Toggle) -->
                    <div class="relative h-52 ${bgClass} flex items-center justify-center p-3 transition-colors border-b border-white/10">
                        <span class="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full badge-chrome-peach text-[10px] font-black tracking-wide">
                            ${item.badge}
                        </span>

                        <!-- Photo 1 / Photo 2 Switcher Pill on Card -->
                        ${media.hasSecondImage ? `
                            <div class="absolute bottom-2.5 left-2.5 z-10 flex items-center bg-[#011016]/90 border border-white/15 rounded-lg p-0.5 text-[10px] backdrop-blur-md">
                                <button onclick="toggleCardMediaView('${item.id}', 'image')" class="px-2 py-0.5 rounded font-black transition ${activeMode !== 'image2' ? 'btn-chrome-primary' : 'text-[#F2F5F6]/70 hover:text-[#F2F5F6]'}">
                                    <i class="fa-solid fa-image mr-1"></i>Img 1
                                </button>
                                <button onclick="toggleCardMediaView('${item.id}', 'image2')" class="px-2 py-0.5 rounded font-black transition flex items-center gap-1 ${activeMode === 'image2' ? 'btn-chrome-secondary' : 'text-[#FDBE9A] hover:text-[#F2F5F6]'}">
                                    <i class="fa-solid fa-images"></i>Img 2
                                </button>
                            </div>
                        ` : (media.hasVideo ? `
                            <div class="absolute bottom-2.5 left-2.5 z-10 flex items-center bg-[#011016]/90 border border-white/15 rounded-lg p-0.5 text-[10px] backdrop-blur-md">
                                <button onclick="toggleCardMediaView('${item.id}', 'image')" class="px-2 py-0.5 rounded font-black transition ${activeMode === 'image' ? 'btn-chrome-primary' : 'text-[#F2F5F6]/70 hover:text-[#F2F5F6]'}">
                                    <i class="fa-solid fa-image mr-1"></i>Photo
                                </button>
                                <button onclick="toggleCardMediaView('${item.id}', 'video')" class="px-2 py-0.5 rounded font-black transition flex items-center gap-1 ${activeMode === 'video' ? 'btn-chrome-secondary' : 'text-[#FDBE9A] hover:text-[#F2F5F6]'}">
                                    <i class="fa-solid fa-play"></i>Video
                                </button>
                            </div>
                        ` : '')}

                        <!-- Fullscreen Zoom Button -->
                        <button onclick="openMediaLightbox('${item.id}', '${activeMode}')" title="Expand Photo & Video" class="absolute bottom-2.5 right-2.5 z-10 w-7 h-7 rounded-lg bg-[#011016]/85 hover:bg-[#0A222B] text-[#F2F5F6]/80 hover:text-[#0CD56F] border border-white/15 flex items-center justify-center text-xs transition">
                            <i class="fa-solid fa-expand"></i>
                        </button>

                        ${visualContent}
                    </div>

                    <!-- Sticker Info: Title, Dimension & Paint -->
                    <div class="p-4 space-y-3">
                        <div class="flex items-start justify-between gap-2">
                            <h3 class="font-bold text-base text-[#F2F5F6] leading-snug group-hover:text-[#0CD56F] transition-colors">${item.name}</h3>
                        </div>
                        
                        <div class="space-y-1.5 text-xs">
                            <div class="flex items-center gap-2 text-[#F2F5F6]/85 bg-[#011016]/75 px-2.5 py-1.5 rounded-lg border border-white/10">
                                <i class="fa-solid fa-ruler-combined text-[#0CD56F] w-4 text-center"></i>
                                <span class="text-[#F2F5F6]/60">Dimension:</span>
                                <strong class="text-[#F2F5F6] ml-auto text-right">${item.dimension}</strong>
                            </div>
                            <div class="flex items-center gap-2 text-[#F2F5F6]/85 bg-[#011016]/75 px-2.5 py-1.5 rounded-lg border border-white/10">
                                <i class="fa-solid fa-fill-drip text-[#FDBE9A] w-4 text-center"></i>
                                <span class="text-[#F2F5F6]/60">Paint:</span>
                                <strong class="text-[#FDBE9A] ml-auto text-right">${item.paint}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Price in INR & Add to Cart Controls -->
                <div class="p-4 pt-0">
                    <div class="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                        <div>
                            <span class="text-[10px] uppercase font-bold text-[#F2F5F6]/60 block">Price / Sticker</span>
                            <span class="text-xl font-black text-[#0CD56F]">₹${item.price}</span>
                        </div>

                        <div class="flex items-center gap-2">
                            <div class="flex items-center bg-[#011016] border border-white/15 rounded-xl p-0.5">
                                <button onclick="changeCardQty('${item.id}', -1)" class="w-7 h-7 rounded-lg hover:bg-[#0A222B] text-[#F2F5F6] font-bold text-xs transition">-</button>
                                <span id="qty-${item.id}" class="w-6 text-center text-xs font-bold text-[#F2F5F6]">${qty}</span>
                                <button onclick="changeCardQty('${item.id}', 1)" class="w-7 h-7 rounded-lg hover:bg-[#0A222B] text-[#F2F5F6] font-bold text-xs transition">+</button>
                            </div>

                            <button onclick="addCatalogStickerToCart('${item.id}')" class="px-3.5 py-2 rounded-xl btn-chrome-primary font-black text-xs flex items-center gap-1.5">
                                <i class="fa-solid fa-cart-plus"></i> Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function addCatalogStickerToCart(productId) {
    const product = dtfProducts.find(p => p.id === productId);
    if (!product) return;
    const qty = cardQuantities[productId] || 1;

    const existingIndex = cart.findIndex(c => !c.isCustom && c.productId === product.id);
    if (existingIndex > -1) {
        cart[existingIndex].qty += qty;
    } else {
        cart.push({
            cartItemId: 'ITEM-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            productId: product.id,
            isCustom: false,
            name: product.name,
            dimension: product.dimension,
            paint: product.paint,
            price: product.price,
            qty: qty
        });
    }

    cardQuantities[productId] = 1;
    renderCatalog();
    saveAndRefreshCart();
    showToast(`Added ${qty}x "${product.name}" to your order!`);
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadAllMediaFromIDB();
    dtfProducts.forEach(p => { cardQuantities[p.id] = 1; });
    renderCatalog();

    if (typeof fetchSupabaseProducts === 'function') {
        try {
            const cloudProducts = await fetchSupabaseProducts();
            if (cloudProducts && cloudProducts.length > 0) {
                cloudProducts.forEach(cp => {
                    const idx = dtfProducts.findIndex(p => p.id === cp.id);
                    if (idx > -1) {
                        const existing = dtfProducts[idx];
                        dtfProducts[idx] = Object.assign({}, existing, cp, {
                            externalImageUrl: cp.externalImageUrl || existing.externalImageUrl || '',
                            imageDataUrl: cp.imageDataUrl || existing.imageDataUrl || '',
                            svgGraphic: existing.svgGraphic || cp.svgGraphic
                        });
                    } else {
                        dtfProducts.unshift(cp);
                    }
                });
                dtfProducts.forEach(p => { cardQuantities[p.id] = cardQuantities[p.id] || 1; });
                renderCatalog();
            }
        } catch (e) {
            console.warn('Supabase catalog load:', e);
        }
    }

    const params = new URLSearchParams(window.location.search);
    const publishedId = params.get('published');
    if (publishedId) {
        filterCategory('All');
        const anchor = document.getElementById('catalog-grid-anchor');
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const publishedItem = dtfProducts.find(p => p.id === publishedId);
        if (publishedItem) {
            showToast(`"${publishedItem.name}" is now live in All Stickers!`);
        }
    }
});

