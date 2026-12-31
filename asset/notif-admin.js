// Pastikan objek `supabaseClient` sudah terinisialisasi sebelumnya
function initNotifikasiPesananOnline(supabaseClient) {
  // Buat container toast di pojok kanan atas jika belum ada
  if (!document.getElementById('toast-pesanan-container')) {
    const container = document.createElement('div');
    container.id = 'toast-pesanan-container';
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 340px;
    `;
    document.body.appendChild(container);
  }

  // Dengarkan perubahan status di tabel pesanan_online
  supabaseClient
    .channel('realtime-pesanan-qris')
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'pesanan_online'
      },
      (payload) => {
        const pesananBaru = payload.new;
        const pesananLama = payload.old;

        // Trigger hanya saat pelanggan menekan "Saya Sudah Bayar"
        if (
          pesananBaru.status === 'menunggu_verifikasi' &&
          pesananLama.status !== 'menunggu_verifikasi'
        ) {
          tampilkanToastPesanan(pesananBaru);
          putarSuaraNotifikasi();
        }
      }
    )
    .subscribe();
}

function tampilkanToastPesanan(pesanan) {
  const container = document.getElementById('toast-pesanan-container');
  const toast = document.createElement('div');
  const totalRp = new Intl.NumberFormat('id-ID').format(pesanan.total_harga);

  toast.className = 'shadow-lg rounded bg-white border-start border-4 border-primary p-3';
  toast.innerHTML = `
    <div class="d-flex justify-content-between align-items-start">
      <div>
        <strong class="text-primary d-block">
          <i class="fas fa-bell me-1"></i> Pesanan QRIS Baru!
        </strong>
        <div class="small mt-1">
          <b>${pesanan.nama_pelanggan}</b> (${pesanan.kode_pesanan})<br>
          Total: <b>Rp ${totalRp}</b><br>
          <span class="text-muted">${pesanan.detail_pesanan}</span>
        </div>
      </div>
      <button type="button" class="btn-close btn-sm ms-2" aria-label="Close"></button>
    </div>
    <div class="mt-2 d-flex gap-2">
      <a href="kasir.html?tab=pesanan-online" class="btn btn-sm btn-primary w-100">
        Cek & Verifikasi
      </a>
    </div>
  `;

  toast.querySelector('.btn-close').onclick = () => toast.remove();
  container.prepend(toast);

  // Otomatis hilang setelah 20 detik jika tidak ditutup
  setTimeout(() => {
    if (toast.parentNode) toast.remove();
  }, 20000);
}

function putarSuaraNotifikasi() {
  // Menggunakan Web Audio API agar tidak wajib butuh file .mp3 eksternal
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // Nada tinggi singkat
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.warn('Suara notifikasi diblokir browser sampai ada interaksi user.', e);
  }
}