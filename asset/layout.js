(function () {
    const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';

    const menuStructure = [
        {
            type: 'link',
            label: 'Dashboard',
            icon: 'fas fa-th-large',
            href: 'dashboard.html',
            match: ['dashboard.html']
        },
        {
            type: 'dropdown',
            id: 'menu-operasional',
            label: 'Operasional',
            icon: 'fas fa-store',
            items: [
                { label: 'Kasir', href: 'kasir.html', match: ['kasir.html'] },
                { label: 'Stok Barang', href: 'stok.html', match: ['stok.html'] },
                { label: 'Belanja', href: 'belanja.html', match: ['belanja.html'] }
            ]
        },
        {
            type: 'dropdown',
            id: 'menu-keuangan',
            label: 'Keuangan & Laporan',
            icon: 'fas fa-chart-pie',
            items: [
                { label: 'Tagihan', href: 'tagihan.html', match: ['tagihan.html'] },
                { label: 'Laporan Penjualan', href: 'penjualan.html', match: ['penjualan.html'] },
                { label: 'Laporan Pengeluaran', href: 'laporan-pengeluaran.html', match: ['laporan-pengeluaran.html'] },
                { label: 'Produk Terlaris', href: 'terlaris.html', match: ['terlaris.html'] }
            ]
        },
        {
            type: 'link',
            label: 'Manajemen Pengguna',
            icon: 'fas fa-cog',
            href: 'pengguna.html',
            match: ['pengguna.html']
        }
    ];

    function injectModalVerifikasiOnline() {
        if (document.getElementById('modalVerifikasiOnline')) return;

        const modalHtml = `
            <div class="modal fade" id="modalVerifikasiOnline" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
                    <div class="modal-content">
                        <div class="modal-header bg-primary">
                            <h5 class="modal-title font-weight-bold text-white">
                                <i class="fas fa-qrcode mr-2"></i>Verifikasi Pesanan Online (QRIS)
                            </h5>
                            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div class="modal-body">
                            <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                                <small class="text-muted">Cek bukti transfer & nominal masuk di <b>GoPay Merchant</b> sebelum menekan Konfirmasi Lunas.</small>
                                <button type="button" class="btn btn-outline-secondary btn-sm" onclick="muatPesananOnline()">
                                    <i class="fas fa-sync-alt mr-1"></i> Muat Ulang
                                </button>
                            </div>
                            <div id="listPesananOnline">
                                <div class="text-center py-4 text-muted">Memuat antrean pesanan...</div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Tutup</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MODAL PREVIEW BUKTI BAYAR (ZOOM) -->
            <div class="modal fade" id="modalPreviewBukti" tabindex="-1" role="dialog" aria-hidden="true" style="z-index: 1060;">
                <div class="modal-dialog modal-dialog-centered" role="document">
                    <div class="modal-content">
                        <div class="modal-header py-2 bg-dark text-white">
                            <h6 class="modal-title font-weight-bold mb-0">
                                <i class="fas fa-receipt mr-1"></i> Bukti Bayar: <span id="zoomBuktiKode">-</span>
                            </h6>
                            <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
                        </div>
                        <div class="modal-body text-center bg-light p-2">
                            <img id="zoomBuktiImg" src="" alt="Bukti Bayar" class="img-fluid rounded border shadow-sm" style="max-height: 75vh; object-fit: contain;" />
                        </div>
                        <div class="modal-footer py-2 d-flex justify-content-between">
                            <a id="zoomBuktiLink" href="#" target="_blank" rel="noopener" class="btn btn-outline-primary btn-sm">
                                <i class="fas fa-external-link-alt mr-1"></i> Buka Penuh
                            </a>
                            <button type="button" class="btn btn-danger btn-sm" data-dismiss="modal">Tutup</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MODAL PROFIL ADMIN -->
            <div class="modal fade" id="modalProfilAdmin" tabindex="-1" role="dialog" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-sm" role="document">
                    <form class="modal-content" onsubmit="simpanProfilAdmin(event)">
                        <div class="modal-header py-2 bg-primary text-white">
                            <h6 class="modal-title font-weight-bold mb-0"><i class="fas fa-user-edit mr-1"></i> Profil Admin</h6>
                            <button type="button" class="close text-white" data-dismiss="modal">&times;</button>
                        </div>
                        <div class="modal-body">
                            <div class="form-group mb-2">
                                <label class="small font-weight-bold mb-1">Username</label>
                                <input type="text" id="admin-profil-username" class="form-control form-control-sm" placeholder="Username..." required />
                            </div>
                            <div class="form-group mb-2">
                                <label class="small font-weight-bold mb-1">Email</label>
                                <input type="email" id="admin-profil-email" class="form-control form-control-sm" placeholder="Email..." required />
                            </div>
                            <div class="form-group mb-2">
                                <label class="small font-weight-bold mb-1">Kata Sandi Baru</label>
                                <input
                                    type="password"
                                    id="admin-profil-password"
                                    class="form-control form-control-sm"
                                    placeholder="Kosongkan jika tidak diubah"
                                    minlength="8"
                                    pattern="(?=.*[a-zA-Z])(?=.*\d).{8,}"
                                    title="Min. 8 karakter (Huruf dan Angka)"
                                    autocomplete="new-password"
                                />
                                <small class="text-muted">Min. 8 karakter (Huruf dan Angka).</small>
                            </div>
                            <div id="admin-profil-alert" class="small mt-2" style="display:none;"></div>
                            <hr class="my-3" />
                            <button id="btn-logout" type="button" class="btn btn-danger btn-sm btn-block font-weight-bold text-white shadow-sm">
                                <i class="fas fa-sign-out-alt mr-1"></i> Log Out
                            </button>
                        </div>
                        <div class="modal-footer py-2">
                            <button type="button" class="btn btn-secondary btn-sm" data-dismiss="modal">Tutup</button>
                            <button type="submit" id="btn-simpan-profil-admin" class="btn btn-success btn-sm font-weight-bold">
                                <i class="fas fa-save mr-1"></i> Simpan
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    function renderLayout() {
        const headerContainer = document.getElementById('tpm-header-slot');
        const sidebarContainer = document.getElementById('sidebar-wrapper');

        if (headerContainer) {
            const cachedUsername = localStorage.getItem('tpm_admin_username') || 'Profil';
            headerContainer.innerHTML = `
                <header class="tpm-header fixed-top d-flex align-items-center justify-content-between px-3 shadow-sm">
                    <div class="d-flex align-items-center">
                        <button id="menu-btn" type="button" class="btn btn-link text-white p-2 mr-2 rounded" title="Buka/Tutup Menu" aria-label="Toggle Sidebar">
                            <i class="fas fa-bars fa-lg"></i>
                        </button>
                        <a href="dashboard.html" class="d-flex align-items-center text-decoration-none">
                            <img src="assets/img/tpmfinal1.webp" alt="Logo TPMKopi" class="rounded-circle p-1 mr-2" style="height: 44px; width: 44px; object-fit: cover;">
                            <div>
                                <div class="tpm-brand-title text-white font-weight-bold">TERAS PUTRO MAPAN</div>
                                <div class="tpm-brand-subtitle text-white d-none d-sm-block">Sistem Operasional Angkringan · Desa Sekebrok</div>
                            </div>
                        </a>
                    </div>
                    <div class="d-flex align-items-center">
                        <button type="button" class="btn btn-light btn-sm font-weight-bold text-primary mr-2 shadow-sm" data-toggle="modal" data-target="#modalVerifikasiOnline" onclick="muatPesananOnline()">
                            <i class="fas fa-bell mr-1"></i> Pesanan Online
                            <span id="badgePesananOnline" class="badge badge-warning text-dark ml-1">0</span>
                        </button>

                        <a href="kasir.html" class="btn btn-light btn-sm font-weight-bold text-primary mr-2 shadow-sm">
                            <i class="fas fa-cash-register mr-1"></i> <span class="d-none d-md-inline">Buka Kasir</span>
                        </a>

                        <button id="btn-profil-admin" type="button" class="btn btn-light btn-sm font-weight-bold text-primary shadow-sm" data-toggle="modal" data-target="#modalProfilAdmin" onclick="bukaModalProfilAdmin()" title="Profil Admin">
                            <i class="fas fa-user-circle mr-1"></i> <span id="header-admin-username">${cachedUsername}</span>
                        </button>
                    </div>
                </header>
            `;
        }

        if (sidebarContainer) {
            const navHtml = menuStructure.map(group => {
                if (group.type === 'link') {
                    const isActive = group.match.includes(currentFile);
                    return `
                        <a href="${group.href}" class="tpm-nav-link ${isActive ? 'active' : ''}">
                            <span><i class="${group.icon} tpm-nav-icon"></i>${group.label}</span>
                        </a>
                    `;
                }

                const hasActiveChild = group.items.some(item => item.match.includes(currentFile));
                const subItemsHtml = group.items.map(sub => {
                    const isSubActive = sub.match.includes(currentFile);
                    return `
                        <a href="${sub.href}" class="tpm-sub-link ${isSubActive ? 'active' : ''}">
                            ${sub.label}
                        </a>
                    `;
                }).join('');

                return `
                    <div class="tpm-dropdown-wrap">
                        <button type="button"
                                class="tpm-nav-toggle ${hasActiveChild ? 'has-active' : ''}"
                                data-toggle="collapse"
                                data-target="#${group.id}"
                                aria-expanded="${hasActiveChild ? 'true' : 'false'}">
                            <span><i class="${group.icon} tpm-nav-icon"></i>${group.label}</span>
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div id="${group.id}" class="collapse ${hasActiveChild ? 'show' : ''} tpm-submenu">
                            ${subItemsHtml}
                        </div>
                    </div>
                `;
            }).join('');

            sidebarContainer.innerHTML = `
                <div class="tpm-nav-group">
                    ${navHtml}
                </div>
            `;
        }

        if (headerContainer) {
            injectModalVerifikasiOnline();
            initGlobalPesananOnline();
        }

        bindSidebarEvents();
    }

    function bindSidebarEvents() {
        const body = document.body;
        const isMobile = () => window.innerWidth < 992;

        const menuBtn = document.getElementById('menu-btn');
        if (menuBtn) {
            menuBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (isMobile()) {
                    body.classList.toggle('sidebar-open');
                } else {
                    body.classList.toggle('sidebar-collapsed');
                }
            });
        }

        const overlay = document.getElementById('sidebar-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => body.classList.remove('sidebar-open'));
        }

        window.addEventListener('resize', () => {
            if (!isMobile()) body.classList.remove('sidebar-open');
        });

        const logoutBtn = document.getElementById('btn-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                localStorage.removeItem('tpm_admin_username');
                if (typeof tpmSupabase !== 'undefined') {
                    await tpmSupabase.auth.signOut();
                }
                window.location.href = 'index.html';
            });
        }
    }

    document.addEventListener('DOMContentLoaded', renderLayout);
})();

/* =========================================================
   GLOBAL PROFIL ADMIN (SIMPAN & AMBIL USERNAME AKTIF)
   ========================================================= */
let currentAdminUser = null;
let currentAdminUsername = localStorage.getItem('tpm_admin_username') || '';

function getDbOnline() {
    if (typeof tpmSupabase !== 'undefined') return tpmSupabase;
    if (typeof supabaseClient !== 'undefined') return supabaseClient;
    return null;
}

async function muatProfilAdmin() {
    const db = getDbOnline();
    if (!db) return '';

    const { data: { user } } = await db.auth.getUser();
    if (!user) return '';
    currentAdminUser = user;

    let username = user.user_metadata?.username || user.user_metadata?.nama || (user.email ? user.email.split('@')[0] : 'Admin');
    const { data: profile } = await db
        .from('profiles')
        .select('username, nama, full_name')
        .eq('id', user.id)
        .maybeSingle();

    if (profile) {
        username = profile.username || profile.nama || profile.full_name || username;
    }

    currentAdminUsername = username;
    localStorage.setItem('tpm_admin_username', username);

    const headerLabel = document.getElementById('header-admin-username');
    if (headerLabel) headerLabel.textContent = username;

    return username;
}

window.getAdminUsernameAktif = async function () {
    if (currentAdminUsername) return currentAdminUsername;
    return (await muatProfilAdmin()) || 'Admin';
};

async function bukaModalProfilAdmin() {
    await muatProfilAdmin();
    if (!currentAdminUser) return;

    document.getElementById('admin-profil-username').value = currentAdminUsername || '';
    document.getElementById('admin-profil-email').value = currentAdminUser.email || '';
    document.getElementById('admin-profil-password').value = '';

    const alertBox = document.getElementById('admin-profil-alert');
    alertBox.style.display = 'none';
    alertBox.textContent = '';
}

async function simpanProfilAdmin(e) {
    e.preventDefault();
    const db = getDbOnline();
    if (!db || !currentAdminUser) return;

    const newUsername = document.getElementById('admin-profil-username').value.trim();
    const newEmail = document.getElementById('admin-profil-email').value.trim();
    const newPassword = document.getElementById('admin-profil-password').value;
    const btn = document.getElementById('btn-simpan-profil-admin');
    const alertBox = document.getElementById('admin-profil-alert');

    if (newPassword) {
        const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            alertBox.className = 'alert alert-danger py-1 px-2 small mt-2 mb-0';
            alertBox.textContent = 'Kata sandi baru harus minimal 8 karakter dengan kombinasi huruf dan angka.';
            alertBox.style.display = 'block';
            return;
        }
    }

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm mr-1"></span> Menyimpan...`;
    alertBox.style.display = 'none';

    try {
        const emailLama = currentAdminUser.email;
        const authPayload = {
            email: newEmail,
            data: { ...currentAdminUser.user_metadata, username: newUsername }
        };
        if (newPassword) {
            authPayload.password = newPassword;
        }

        const { data: updatedAuth, error: errAuth } = await db.auth.updateUser(authPayload);
        if (errAuth) throw errAuth;
        if (updatedAuth?.user) currentAdminUser = updatedAuth.user;

        await db
            .from('profiles')
            .update({ username: newUsername, email: newEmail })
            .eq('id', currentAdminUser.id);

        currentAdminUsername = newUsername;
        localStorage.setItem('tpm_admin_username', newUsername);

        const headerLabel = document.getElementById('header-admin-username');
        if (headerLabel) headerLabel.textContent = newUsername;

        alertBox.className = 'alert alert-success py-1 px-2 small mt-2 mb-0';
        alertBox.innerHTML = `Profil berhasil diperbarui!${newEmail !== emailLama ? ' Cek email untuk konfirmasi perubahan email.' : ''}`;
        alertBox.style.display = 'block';
        document.getElementById('admin-profil-password').value = '';
    } catch (err) {
        alertBox.className = 'alert alert-danger py-1 px-2 small mt-2 mb-0';
        alertBox.textContent = 'Gagal memperbarui profil: ' + err.message;
        alertBox.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.innerHTML = `<i class="fas fa-save mr-1"></i> Simpan`;
    }
}

/* =========================================================
   GLOBAL NOTIFIKASI & VERIFIKASI PESANAN ONLINE (SEMUA HALAMAN)
   ========================================================= */
function initGlobalPesananOnline() {
    const db = getDbOnline();
    if (!db) return;

    if (typeof initNotifikasiPesananOnline === 'function') {
        initNotifikasiPesananOnline(db);
    }

    updateBadgePesananOnline();
    muatProfilAdmin();

    db.channel('global-badge-pesanan-online')
        .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'pesanan_online' },
            () => {
                updateBadgePesananOnline();
            }
        )
        .subscribe();
}

async function updateBadgePesananOnline() {
    const db = getDbOnline();
    if (!db) return;

    const { count, error } = await db
        .from('pesanan_online')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'menunggu_verifikasi');

    if (!error) {
        const badge = document.getElementById('badgePesananOnline');
        if (badge) badge.textContent = count || 0;
    }
}

function bukaPreviewBukti(url, kodePesanan) {
    if (!url) return;
    document.getElementById('zoomBuktiKode').textContent = kodePesanan || '-';
    document.getElementById('zoomBuktiImg').src = url;
    document.getElementById('zoomBuktiLink').href = url;
    $('#modalPreviewBukti').modal('show');
}

async function muatPesananOnline() {
    const db = getDbOnline();
    const container = document.getElementById('listPesananOnline');
    if (!db || !container) return;

    container.innerHTML = `<div class="text-center py-4 text-muted">Memuat antrean pesanan...</div>`;

    const { data, error } = await db
        .from('pesanan_online')
        .select('*')
        .eq('status', 'menunggu_verifikasi')
        .order('created_at', { ascending: true });

    if (error) {
        container.innerHTML = `<div class="alert alert-danger mb-0">Gagal memuat: ${error.message}</div>`;
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = `<div class="text-center py-4 text-muted">Tidak ada pesanan online yang menunggu verifikasi.</div>`;
        updateBadgePesananOnline();
        return;
    }

    container.innerHTML = data.map(p => {
        const totalRp = new Intl.NumberFormat('id-ID').format(p.total_harga || 0);
        const waktu = new Date(p.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        const buktiHtml = p.bukti_bayar_url
            ? `
                <div class="mt-2 pt-2 border-top d-flex align-items-center" style="gap: 10px;">
                    <img src="${p.bukti_bayar_url}"
                         alt="Bukti ${p.kode_pesanan}"
                         class="rounded border shadow-sm"
                         style="width: 68px; height: 68px; object-fit: cover; cursor: pointer;"
                         onclick="bukaPreviewBukti('${p.bukti_bayar_url}', '${p.kode_pesanan}')"
                         title="Klik untuk memperbesar bukti bayar" />
                    <div>
                        <div class="small font-weight-bold text-success">
                            <i class="fas fa-check-circle mr-1"></i>Bukti Transfer Terlampir
                        </div>
                        <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 mt-1"
                                onclick="bukaPreviewBukti('${p.bukti_bayar_url}', '${p.kode_pesanan}')">
                            <i class="fas fa-search-plus mr-1"></i>Lihat Bukti
                        </button>
                    </div>
                </div>`
            : `
                <div class="mt-2 pt-2 border-top">
                    <small class="text-danger font-weight-bold">
                        <i class="fas fa-exclamation-triangle mr-1"></i>Belum ada bukti transfer terunggah
                    </small>
                </div>`;

        return `
            <div class="border rounded p-3 mb-2 bg-white shadow-sm">
                <div class="d-flex justify-content-between align-items-start flex-wrap">
                    <div class="mb-2 pr-2" style="flex: 1; min-width: 220px;">
                        <span class="badge badge-primary mr-1">${p.kode_pesanan}</span>
                        <span class="badge badge-warning text-dark mr-1">QRIS</span>
                        <small class="text-muted">${waktu} WIB</small>
                        <div class="font-weight-bold mt-1" style="font-size: 1rem;">${p.nama_pelanggan}</div>
                        <div class="small text-dark">${p.detail_pesanan}</div>
                        ${buktiHtml}
                    </div>
                    <div class="text-right">
                        <div class="font-weight-bold text-primary" style="font-size: 1.1rem;">Rp ${totalRp}</div>
                        <div class="mt-2 d-flex justify-content-end" style="gap: 6px;">
                            <button type="button" class="btn btn-sm btn-outline-danger font-weight-bold" onclick="tolakPesananOnline(${p.id}, '${p.kode_pesanan}')">
                                Tolak
                            </button>
                            <button type="button" class="btn btn-sm btn-success font-weight-bold" id="btn-lunas-${p.id}" onclick="konfirmasiLunasOnline(${p.id})">
                                <i class="fas fa-check mr-1"></i> Konfirmasi Lunas
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    updateBadgePesananOnline();
}

async function kurangiStokBarangGlobal(barangId, namaFallback, jumlahKurang) {
    const db = getDbOnline();
    if (!db || !jumlahKurang || jumlahKurang <= 0) return;

    let query = db.from('barang').select('id, stok');
    if (barangId) {
        query = query.eq('id', barangId).single();
    } else {
        query = query.ilike('nama_barang', `%${namaFallback}%`).limit(1).maybeSingle();
    }

    const { data: barang } = await query;
    if (!barang) return;

    const stokBaru = Math.max(0, Number(barang.stok || 0) - Number(jumlahKurang));
    await db.from('barang').update({ stok: stokBaru }).eq('id', barang.id);
}

async function konfirmasiLunasOnline(orderId) {
    const db = getDbOnline();
    if (!db) return;

    const btn = document.getElementById(`btn-lunas-${orderId}`);
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner-border spinner-border-sm mr-1"></span> Proses...`;
    }

    const { data: order, error: errFetch } = await db
        .from('pesanan_online')
        .select('*')
        .eq('id', orderId)
        .single();

    if (errFetch || !order) {
        alert('Gagal mengambil data pesanan.');
        if (btn) btn.disabled = false;
        return;
    }

    const now = new Date();
    const items = Array.isArray(order.items) ? order.items : [];
    const adminUsername = await window.getAdminUsernameAktif();

    const { data: trxBaru, error: errPenjualan } = await db
        .from('penjualan')
        .insert([{
            nomor_transaksi: order.kode_pesanan,
            nama_pelanggan: order.nama_pelanggan,
            metode_pembayaran: 'qris',
            total: order.total_harga,
            omzet: order.total_harga,
            status: 'selesai',
            status_pembayaran: 'lunas',
            tanggal: now.toISOString(),
            tanggal_lunas: now.toISOString(),
            admin_username: adminUsername
        }])
        .select()
        .single();

    if (errPenjualan || !trxBaru) {
        alert('Gagal memasukkan ke laporan penjualan: ' + (errPenjualan?.message || 'Error'));
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = `<i class="fas fa-check mr-1"></i> Konfirmasi Lunas`;
        }
        return;
    }

    let totalEs = 0;
    let isBungkus = false;

    for (const item of items) {
        const qty = Number(item.qty || 1);
        if (item.id) {
            const hargaPerItem = qty > 0 ? Math.round((Number(order.total_harga || 0) / items.length) / qty) : 0;
            await db.from('detail_penjualan').insert([{
                penjualan_id: trxBaru.id,
                barang_id: item.id,
                jumlah: qty,
                harga_satuan: item.harga || hargaPerItem,
                keterangan: item.serving && item.serving !== '-' ? item.serving : null
            }]);
        }

        await kurangiStokBarangGlobal(item.id, item.nama, qty);
        if ((item.serving || '').toLowerCase() === 'es') {
            totalEs += qty;
        }
        if (item.bungkus) {
            isBungkus = true;
        }
    }

    if (totalEs > 0) await kurangiStokBarangGlobal(null, 'sedotan', totalEs);
    if (isBungkus) {
        await kurangiStokBarangGlobal(null, 'plastik', 1);
        await kurangiStokBarangGlobal(null, 'kantong plastik', 1);
    }

    await db
        .from('pesanan_online')
        .update({ status: 'lunas' })
        .eq('id', orderId);

    alert(`Pesanan ${order.kode_pesanan} dikonfirmasi lunas & masuk ke laporan penjualan!`);
    muatPesananOnline();
}

async function tolakPesananOnline(orderId, kodePesanan) {
    const db = getDbOnline();
    if (!db) return;
    if (!confirm(`Yakin ingin membatalkan pesanan ${kodePesanan}?`)) return;

    const { error } = await db
        .from('pesanan_online')
        .update({ status: 'dibatalkan' })
        .eq('id', orderId);

    if (error) {
        alert('Gagal membatalkan pesanan: ' + error.message);
        return;
    }

    muatPesananOnline();
}

function renderSintaPagination(containerEl, currentPage, totalPages, callbackName) {
    if (!containerEl) return;
    if (totalPages <= 1) {
        containerEl.innerHTML = '';
        return;
    }

    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = startPage + maxVisible - 1;

    if (endPage > totalPages) {
        endPage = totalPages;
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    let html = `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="javascript:void(0)" onclick="${currentPage === 1 ? '' : `${callbackName}(${currentPage - 1})`}">Previous</a>
        </li>`;

    for (let i = startPage; i <= endPage; i++) {
        html += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="javascript:void(0)" onclick="${callbackName}(${i})">${i}</a>
            </li>`;
    }

    html += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="javascript:void(0)" onclick="${currentPage === totalPages ? '' : `${callbackName}(${currentPage + 1})`}">Next</a>
        </li>`;

    containerEl.innerHTML = html;
}