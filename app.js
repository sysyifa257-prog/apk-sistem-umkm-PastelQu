const STORAGE_KEY = "patelqu_umkm_v1";
const AUTH_KEY = "patelqu_auth_v1";
const ADMIN_PASS = "admin123";

function checkAuth() {
  const isAuth = sessionStorage.getItem(AUTH_KEY) === "true";
  document.getElementById("loginScreen").style.display = isAuth ? "none" : "flex";
  document.getElementById("appShell").style.display = isAuth ? "flex" : "none";
}

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const pass = document.getElementById("loginPassword").value;
  const errEl = document.getElementById("loginError");
  if (pass === ADMIN_PASS) {
    sessionStorage.setItem(AUTH_KEY, "true");
    errEl.textContent = "";
    document.getElementById("loginPassword").value = "";
    checkAuth();
  } else {
    errEl.textContent = "Kata sandi salah! Silakan coba lagi.";
  }
});

document.getElementById("btnLogout").addEventListener("click", () => {
  sessionStorage.removeItem(AUTH_KEY);
  checkAuth();
});

checkAuth();

const DEFAULT_STATE = {
  products: [
    { kode: "SKU-001", nama: "Pastel isi abon", kategori: "Kripik", stokAwal: 50, hargaJual: 10000 },
    { kode: "SKU-002", nama: "Pastel", kategori: "Kripik", stokAwal: 100, hargaJual: 10000 },
    { kode: "SKU-003", nama: "Keripik pisang", kategori: "Kripik", stokAwal: 100, hargaJual: 10000 }
  ],
  suppliers: [
    { id: "SUP-1", nama: "CV Bahan Pangan Jaya", kontak: "0812-3456-7890 (Bandung)" },
    { id: "SUP-2", nama: "UD Abon Nusantara", kontak: "0813-9876-5432 (Surabaya)" }
  ],
  paymentMethods: ["Transfer Bank", "Tunai / Cash", "QRIS", "E-Wallet"],
  paymentStatuses: ["Lunas", "Belum Lunas", "DP"],
  shippingStatusesMasuk: ["Diterima", "Dalam Perjalanan", "Dipesan"],
  shippingStatusesKeluar: ["Terkirim", "Diproses", "Menunggu Kurir"],
  biayaOperasional: 250000,
  affiliates: [
    { kode: "AFF-01", nama: "Rina Sari", kontak: "0812-1111-2222" },
    { kode: "AFF-02", nama: "Budi Santoso", kontak: "0856-3333-4444" }
  ],
  barangMasuk: [
    {
      id: "bm-1",
      tanggal: "2026-12-01",
      noTransaksi: "BM-001",
      kodeProduk: "SKU-001",
      jumlah: 30,
      hargaSatuan: 9000,
      pemasok: "UD Abon Nusantara",
      metode: "Transfer Bank",
      statusBayar: "Lunas",
      statusKirim: "Diterima"
    },
    {
      id: "bm-2",
      tanggal: "2026-12-05",
      noTransaksi: "BM-002",
      kodeProduk: "SKU-003",
      jumlah: 40,
      hargaSatuan: 6000,
      pemasok: "CV Bahan Pangan Jaya",
      metode: "QRIS",
      statusBayar: "Lunas",
      statusKirim: "Diterima"
    }
  ],
  barangKeluar: [
    {
      id: "bk-1",
      tanggal: "2026-12-08",
      noInvoice: "INV-001",
      kodeProduk: "SKU-001",
      jumlah: 20,
      hargaSatuan: 15000,
      pembeli: "Toko Oleh-Oleh Maju",
      tujuan: "Jakarta",
      metode: "Transfer Bank",
      statusBayar: "Lunas",
      statusKirim: "Terkirim",
      affiliateKode: "AFF-01"
    },
    {
      id: "bk-2",
      tanggal: "2026-12-12",
      noInvoice: "INV-002",
      kodeProduk: "SKU-002",
      jumlah: 25,
      hargaSatuan: 12000,
      pembeli: "Ibu Ani",
      tujuan: "Semarang",
      metode: "QRIS",
      statusBayar: "Lunas",
      statusKirim: "Terkirim",
      affiliateKode: ""
    }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatRp(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function getProductName(kode) {
  const p = state.products.find((x) => x.kode === kode);
  return p ? p.nama : kode;
}

function badgeClass(status) {
  if (["Lunas", "Diterima", "Terkirim"].includes(status)) return "badge-success";
  if (["DP", "Dalam Perjalanan", "Diproses"].includes(status)) return "badge-warning";
  return "badge-danger";
}

// Perhitungan Stok Otomatis: hanya hitung transaksi yang sudah Diterima / Terkirim
function calculateStock() {
  return state.products.map((prod) => {
    const masuk = state.barangMasuk
      .filter((m) => m.kodeProduk === prod.kode && m.statusKirim === "Diterima")
      .reduce((acc, m) => acc + Number(m.jumlah), 0);

    const keluar = state.barangKeluar
      .filter((k) => k.kodeProduk === prod.kode && k.statusKirim === "Terkirim")
      .reduce((acc, k) => acc + Number(k.jumlah), 0);

    const stokAkhir = Number(prod.stokAwal) + masuk - keluar;
    return { ...prod, masuk, keluar, stokAkhir };
  });
}

// Navigation
const navItems = document.querySelectorAll(".nav-item");
const tabPanels = document.querySelectorAll(".tab-panel");
const pageTitle = document.getElementById("pageTitle");
const sidebar = document.getElementById("sidebar");

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    navItems.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    tabPanels.forEach((p) => p.classList.remove("active"));
    document.getElementById("tab-" + tab).classList.add("active");
    pageTitle.textContent = btn.textContent.trim();
    sidebar.classList.remove("open");
    renderAll();
  });
});

document.getElementById("menuToggle").addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

// Populate Select Dropdowns
function populateSelects() {
  const prodOpts = state.products
    .map((p) => `<option value="${p.kode}">${p.kode} — ${p.nama}</option>`)
    .join("");
  document.getElementById("bmProduk").innerHTML = prodOpts;
  document.getElementById("bkProduk").innerHTML = prodOpts;
  document.getElementById("filterProduct").innerHTML =
    `<option value="ALL">Semua Produk</option>` + prodOpts;

  const metodeOpts = state.paymentMethods.map((m) => `<option value="${m}">${m}</option>`).join("");
  document.getElementById("bmMetode").innerHTML = metodeOpts;
  document.getElementById("bkMetode").innerHTML = metodeOpts;

  const bayarOpts = state.paymentStatuses.map((s) => `<option value="${s}">${s}</option>`).join("");
  document.getElementById("bmStatusBayar").innerHTML = bayarOpts;
  document.getElementById("bkStatusBayar").innerHTML = bayarOpts;

  document.getElementById("bmStatusKirim").innerHTML = state.shippingStatusesMasuk
    .map((s) => `<option value="${s}">${s}</option>`)
    .join("");
  document.getElementById("bkStatusKirim").innerHTML = state.shippingStatusesKeluar
    .map((s) => `<option value="${s}">${s}</option>`)
    .join("");

  document.getElementById("bkAffiliate").innerHTML =
    `<option value="">— Tanpa Affiliate —</option>` +
    state.affiliates.map((a) => `<option value="${a.kode}">${a.kode} (${a.nama})</option>`).join("");

  document.getElementById("selectInvoice").innerHTML = state.barangKeluar.length
    ? state.barangKeluar.map((k) => `<option value="${k.id}">${k.noInvoice} — ${k.pembeli}</option>`).join("")
    : `<option value="">Belum ada transaksi</option>`;

  document.getElementById("selectPO").innerHTML = state.barangMasuk.length
    ? state.barangMasuk.map((m) => `<option value="${m.id}">${m.noTransaksi} — ${m.pemasok}</option>`).join("")
    : `<option value="">Belum ada transaksi</option>`;
}

// Render Dashboard Global
function renderDashboardGlobal() {
  const totalMasuk = state.barangMasuk.reduce((s, m) => s + m.jumlah * m.hargaSatuan, 0);
  const totalKeluar = state.barangKeluar.reduce((s, k) => s + k.jumlah * k.hargaSatuan, 0);
  const komisiAffiliate = state.barangKeluar
    .filter((k) => k.affiliateKode)
    .reduce((s, k) => s + k.jumlah * k.hargaSatuan * 0.5, 0);
  const labaKotor = totalKeluar - totalMasuk;
  const labaBersih = labaKotor - Number(state.biayaOperasional || 0) - komisiAffiliate;
  const stockList = calculateStock();
  const totalStok = stockList.reduce((s, p) => s + p.stokAkhir, 0);

  document.getElementById("globalKpiGrid").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Total Penjualan (Barang Keluar)</div>
      <div class="kpi-value">${formatRp(totalKeluar)}</div>
      <div class="kpi-sub">${state.barangKeluar.length} transaksi penjualan</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Pembelian (Barang Masuk)</div>
      <div class="kpi-value">${formatRp(totalMasuk)}</div>
      <div class="kpi-sub">${state.barangMasuk.length} transaksi pembelian</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Stok Tersedia</div>
      <div class="kpi-value">${totalStok} pcs</div>
      <div class="kpi-sub">${state.products.length} SKU produk aktif</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Estimasi Laba Bersih</div>
      <div class="kpi-value" style="color:${labaBersih >= 0 ? "var(--success)" : "var(--danger)"}">${formatRp(labaBersih)}</div>
      <div class="kpi-sub">Setelah biaya ops & komisi 50%</div>
    </div>
  `;

  document.getElementById("globalProfitSummary").innerHTML = `
    <div class="stock-bar-head"><span>Pendapatan Penjualan</span><span>${formatRp(totalKeluar)}</span></div>
    <div class="stock-bar-head"><span>Pembelian Barang Masuk</span><span>- ${formatRp(totalMasuk)}</span></div>
    <div class="stock-bar-head"><span>Laba Kotor</span><span>${formatRp(labaKotor)}</span></div>
    <div class="stock-bar-head"><span>Biaya Operasional</span><span>- ${formatRp(state.biayaOperasional)}</span></div>
    <div class="stock-bar-head"><span>Komisi Affiliate (50%)</span><span>- ${formatRp(komisiAffiliate)}</span></div>
    <hr class="divider" />
    <div class="stock-bar-head" style="font-size:15px"><span>Laba Bersih</span><span>${formatRp(labaBersih)}</span></div>
  `;

  const maxStok = Math.max(...stockList.map((s) => s.stokAkhir), 1);
  document.getElementById("globalStockChart").innerHTML = stockList
    .map(
      (p) => `
      <div class="stock-bar-item">
        <div class="stock-bar-head">
          <span>${p.nama} (${p.kode})</span>
          <span>${p.stokAkhir} pcs</span>
        </div>
        <div class="stock-bar-track">
          <div class="stock-bar-fill" style="width:${Math.max(4, (p.stokAkhir / maxStok) * 100)}%"></div>
        </div>
      </div>`
    )
    .join("");

  const recent = [
    ...state.barangMasuk.map((m) => ({
      tanggal: m.tanggal,
      jenis: "Masuk",
      doc: m.noTransaksi,
      produk: getProductName(m.kodeProduk),
      jumlah: m.jumlah,
      total: m.jumlah * m.hargaSatuan,
      status: m.statusKirim
    })),
    ...state.barangKeluar.map((k) => ({
      tanggal: k.tanggal,
      jenis: "Keluar",
      doc: k.noInvoice,
      produk: getProductName(k.kodeProduk),
      jumlah: k.jumlah,
      total: k.jumlah * k.hargaSatuan,
      status: k.statusKirim
    }))
  ]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 8);

  document.querySelector("#globalRecentTable tbody").innerHTML = recent
    .map(
      (r) => `
      <tr>
        <td>${r.tanggal}</td>
        <td><span class="badge ${r.jenis === "Masuk" ? "badge-info" : "badge-warning"}">${r.jenis}</span></td>
        <td><strong>${r.doc}</strong></td>
        <td>${r.produk}</td>
        <td>${r.jumlah} pcs</td>
        <td>${formatRp(r.total)}</td>
        <td><span class="badge ${badgeClass(r.status)}">${r.status}</span></td>
      </tr>`
    )
    .join("");
}

// Render Dashboard Terfilter
function renderDashboardFilter() {
  const start = document.getElementById("filterStartDate").value;
  const end = document.getElementById("filterEndDate").value;
  const prod = document.getElementById("filterProduct").value || "ALL";

  const match = (item) => {
    if (start && item.tanggal < start) return false;
    if (end && item.tanggal > end) return false;
    if (prod !== "ALL" && item.kodeProduk !== prod) return false;
    return true;
  };

  const masuk = state.barangMasuk.filter(match);
  const keluar = state.barangKeluar.filter(match);
  const sumMasuk = masuk.reduce((s, m) => s + m.jumlah * m.hargaSatuan, 0);
  const sumKeluar = keluar.reduce((s, k) => s + k.jumlah * k.hargaSatuan, 0);

  document.getElementById("filterKpiGrid").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Penjualan Terfilter</div>
      <div class="kpi-value">${formatRp(sumKeluar)}</div>
      <div class="kpi-sub">${keluar.length} transaksi</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Pembelian Terfilter</div>
      <div class="kpi-value">${formatRp(sumMasuk)}</div>
      <div class="kpi-sub">${masuk.length} transaksi</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Selisih (Laba Kotor)</div>
      <div class="kpi-value">${formatRp(sumKeluar - sumMasuk)}</div>
    </div>
  `;

  const rows = [
    ...masuk.map((m) => ({
      tanggal: m.tanggal,
      tipe: "Barang Masuk",
      doc: m.noTransaksi,
      produk: getProductName(m.kodeProduk),
      jumlah: m.jumlah,
      total: m.jumlah * m.hargaSatuan,
      bayar: m.statusBayar,
      kirim: m.statusKirim
    })),
    ...keluar.map((k) => ({
      tanggal: k.tanggal,
      tipe: "Barang Keluar",
      doc: k.noInvoice,
      produk: getProductName(k.kodeProduk),
      jumlah: k.jumlah,
      total: k.jumlah * k.hargaSatuan,
      bayar: k.statusBayar,
      kirim: k.statusKirim
    }))
  ].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  document.querySelector("#filterTable tbody").innerHTML = rows.length
    ? rows
        .map(
          (r) => `
      <tr>
        <td>${r.tanggal}</td>
        <td>${r.tipe}</td>
        <td>${r.doc}</td>
        <td>${r.produk}</td>
        <td>${r.jumlah} pcs</td>
        <td>${formatRp(r.total)}</td>
        <td><span class="badge ${badgeClass(r.bayar)}">${r.bayar}</span></td>
        <td><span class="badge ${badgeClass(r.kirim)}">${r.kirim}</span></td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="8" style="text-align:center;color:var(--muted)">Tidak ada data pada filter ini.</td></tr>`;
}

// Render Tables
function renderBarangMasuk() {
  document.querySelector("#tableBarangMasuk tbody").innerHTML = state.barangMasuk
    .map(
      (m) => `
      <tr>
        <td>${m.tanggal}</td>
        <td><strong>${m.noTransaksi}</strong></td>
        <td>${getProductName(m.kodeProduk)}</td>
        <td>${m.jumlah} pcs</td>
        <td>${formatRp(m.hargaSatuan)}</td>
        <td>${formatRp(m.jumlah * m.hargaSatuan)}</td>
        <td>${m.pemasok}</td>
        <td>${m.metode}</td>
        <td><span class="badge ${badgeClass(m.statusBayar)}">${m.statusBayar}</span></td>
        <td><span class="badge ${badgeClass(m.statusKirim)}">${m.statusKirim}</span></td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteBM('${m.id}')">Hapus</button></td>
      </tr>`
    )
    .join("");
}

function renderBarangKeluar() {
  document.querySelector("#tableBarangKeluar tbody").innerHTML = state.barangKeluar
    .map(
      (k) => `
      <tr>
        <td>${k.tanggal}</td>
        <td><strong>${k.noInvoice}</strong></td>
        <td>${getProductName(k.kodeProduk)}</td>
        <td>${k.jumlah} pcs</td>
        <td>${formatRp(k.jumlah * k.hargaSatuan)}</td>
        <td>${k.pembeli}</td>
        <td>${k.tujuan}</td>
        <td>${k.metode}</td>
        <td><span class="badge ${badgeClass(k.statusBayar)}">${k.statusBayar}</span></td>
        <td><span class="badge ${badgeClass(k.statusKirim)}">${k.statusKirim}</span></td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteBK('${k.id}')">Hapus</button></td>
      </tr>`
    )
    .join("");
}

function renderStok() {
  const list = calculateStock();
  document.querySelector("#tableStok tbody").innerHTML = list
    .map((p) => {
      const status = p.stokAkhir <= 20 ? "Stok Menipis" : "Aman";
      const cls = p.stokAkhir <= 20 ? "badge-danger" : "badge-success";
      return `
      <tr>
        <td><strong>${p.kode}</strong></td>
        <td>${p.nama}</td>
        <td>${p.kategori}</td>
        <td>${p.stokAwal} pcs</td>
        <td>+ ${p.masuk} pcs</td>
        <td>- ${p.keluar} pcs</td>
        <td><strong>${p.stokAkhir} pcs</strong></td>
        <td><span class="badge ${cls}">${status}</span></td>
      </tr>`;
    })
    .join("");
}

function renderInvoice() {
  const id = document.getElementById("selectInvoice").value;
  const k = state.barangKeluar.find((x) => x.id === id) || state.barangKeluar[0];
  const box = document.getElementById("invoicePreview");
  if (!k) {
    box.innerHTML = "<p>Belum ada data penjualan untuk dibuatkan Invoice.</p>";
    return;
  }
  const total = k.jumlah * k.hargaSatuan;
  box.innerHTML = `
    <div class="doc-header">
      <div>
        <div class="doc-title">INVOICE</div>
        <div><strong>PatelQu UMKM</strong> — Aneka Pastel & Keripik</div>
      </div>
      <div style="text-align:right">
        <div><strong>No:</strong> ${k.noInvoice}</div>
        <div><strong>Tanggal:</strong> ${k.tanggal}</div>
      </div>
    </div>
    <div class="doc-meta">
      <div>
        <strong>Ditagihkan Kepada:</strong><br/>
        ${k.pembeli}<br/>
        Tujuan: ${k.tujuan}
      </div>
      <div style="text-align:right">
        <strong>Metode Bayar:</strong> ${k.metode}<br/>
        <strong>Status Bayar:</strong> ${k.statusBayar}<br/>
        <strong>Status Kirim:</strong> ${k.statusKirim}
      </div>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Produk</th>
          <th>Qty</th>
          <th>Harga Satuan</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${getProductName(k.kodeProduk)} (${k.kodeProduk})</td>
          <td>${k.jumlah} pcs</td>
          <td>${formatRp(k.hargaSatuan)}</td>
          <td>${formatRp(total)}</td>
        </tr>
      </tbody>
    </table>
    <div class="doc-total">Total Tagihan: ${formatRp(total)}</div>
  `;
}

function renderPO() {
  const id = document.getElementById("selectPO").value;
  const m = state.barangMasuk.find((x) => x.id === id) || state.barangMasuk[0];
  const box = document.getElementById("poPreview");
  if (!m) {
    box.innerHTML = "<p>Belum ada data barang masuk untuk dibuatkan Purchase Order.</p>";
    return;
  }
  const total = m.jumlah * m.hargaSatuan;
  box.innerHTML = `
    <div class="doc-header">
      <div>
        <div class="doc-title">PURCHASE ORDER</div>
        <div><strong>PatelQu UMKM</strong> — Dokumen Pemesanan Barang</div>
      </div>
      <div style="text-align:right">
        <div><strong>No. PO:</strong> PO-${m.noTransaksi}</div>
        <div><strong>Tanggal:</strong> ${m.tanggal}</div>
      </div>
    </div>
    <div class="doc-meta">
      <div>
        <strong>Kepada Pemasok:</strong><br/>
        ${m.pemasok}
      </div>
      <div style="text-align:right">
        <strong>Metode Bayar:</strong> ${m.metode}<br/>
        <strong>Status Bayar:</strong> ${m.statusBayar}<br/>
        <strong>Status Kirim:</strong> ${m.statusKirim}
      </div>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Produk</th>
          <th>Qty</th>
          <th>Harga Satuan</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${getProductName(m.kodeProduk)} (${m.kodeProduk})</td>
          <td>${m.jumlah} pcs</td>
          <td>${formatRp(m.hargaSatuan)}</td>
          <td>${formatRp(total)}</td>
        </tr>
      </tbody>
    </table>
    <div class="doc-total">Total Pemesanan: ${formatRp(total)}</div>
  `;
}

function renderAffiliate() {
  let totalSales = 0;
  let totalKomisi = 0;

  const rows = state.affiliates.map((a) => {
    const txs = state.barangKeluar.filter((k) => k.affiliateKode === a.kode);
    const sales = txs.reduce((s, k) => s + k.jumlah * k.hargaSatuan, 0);
    const komisi = sales * 0.5;
    totalSales += sales;
    totalKomisi += komisi;
    return `
      <tr>
        <td><strong>${a.kode}</strong></td>
        <td>${a.nama}</td>
        <td>${a.kontak}</td>
        <td>${txs.length} transaksi</td>
        <td>${formatRp(sales)}</td>
        <td><strong>${formatRp(komisi)}</strong></td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteAffiliate('${a.kode}')">Hapus</button></td>
      </tr>`;
  });

  document.getElementById("affiliateKpiGrid").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Mitra Affiliate Aktif</div>
      <div class="kpi-value">${state.affiliates.length} Mitra</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Penjualan via Affiliate</div>
      <div class="kpi-value">${formatRp(totalSales)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Komisi (50%)</div>
      <div class="kpi-value">${formatRp(totalKomisi)}</div>
    </div>
  `;

  document.querySelector("#tableAffiliate tbody").innerHTML = rows.join("");
}

function renderPengaturan() {
  document.querySelector("#tableProduk tbody").innerHTML = state.products
    .map(
      (p) => `
      <tr>
        <td><strong>${p.kode}</strong></td>
        <td>${p.nama}</td>
        <td>${p.kategori}</td>
        <td>${p.stokAwal}</td>
        <td>${formatRp(p.hargaJual)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteProduk('${p.kode}')">Hapus</button></td>
      </tr>`
    )
    .join("");

  document.querySelector("#tablePemasok tbody").innerHTML = state.suppliers
    .map(
      (s) => `
      <tr>
        <td><strong>${s.nama}</strong></td>
        <td>${s.kontak}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deletePemasok('${s.id}')">Hapus</button></td>
      </tr>`
    )
    .join("");

  document.getElementById("setBiayaOps").value = state.biayaOperasional || 0;
}

function renderRekapPenjualan() {
  const start = document.getElementById("rekapStartDate").value;
  const end = document.getElementById("rekapEndDate").value;

  const filtered = state.barangKeluar.filter((k) => {
    if (start && k.tanggal < start) return false;
    if (end && k.tanggal > end) return false;
    return true;
  });

  const totalTx = filtered.length;
  const totalUnit = filtered.reduce((s, k) => s + Number(k.jumlah), 0);
  const totalOmzet = filtered.reduce((s, k) => s + Number(k.jumlah) * Number(k.hargaSatuan), 0);

  document.getElementById("rekapKpiGrid").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Total Transaksi Penjualan</div>
      <div class="kpi-value">${totalTx} Transaksi</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Unit Terjual</div>
      <div class="kpi-value">${totalUnit} pcs</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Omzet Penjualan</div>
      <div class="kpi-value" style="color:var(--success)">${formatRp(totalOmzet)}</div>
    </div>
  `;

  const byProduct = state.products.map((p) => {
    const txs = filtered.filter((k) => k.kodeProduk === p.kode);
    const unit = txs.reduce((s, k) => s + Number(k.jumlah), 0);
    const omzet = txs.reduce((s, k) => s + Number(k.jumlah) * Number(k.hargaSatuan), 0);
    return { kode: p.kode, nama: p.nama, count: txs.length, unit, omzet };
  });

  document.querySelector("#tableRekapProduk tbody").innerHTML = byProduct
    .map(
      (r) => `
      <tr>
        <td><strong>${r.kode}</strong></td>
        <td>${r.nama}</td>
        <td>${r.count} transaksi</td>
        <td>${r.unit} pcs</td>
        <td><strong>${formatRp(r.omzet)}</strong></td>
      </tr>`
    )
    .join("");
}

function renderAll() {
  populateSelects();
  renderDashboardGlobal();
  renderDashboardFilter();
  renderRekapPenjualan();
  renderBarangMasuk();
  renderBarangKeluar();
  renderStok();
  renderInvoice();
  renderPO();
  renderAffiliate();
  renderPengaturan();
}

// Form Handlers
document.getElementById("formBarangMasuk").addEventListener("submit", (e) => {
  e.preventDefault();
  state.barangMasuk.unshift({
    id: "bm-" + Date.now(),
    tanggal: document.getElementById("bmTanggal").value,
    noTransaksi: document.getElementById("bmNoTransaksi").value,
    kodeProduk: document.getElementById("bmProduk").value,
    jumlah: Number(document.getElementById("bmJumlah").value),
    hargaSatuan: Number(document.getElementById("bmHarga").value),
    pemasok: document.getElementById("bmPemasok").value,
    metode: document.getElementById("bmMetode").value,
    statusBayar: document.getElementById("bmStatusBayar").value,
    statusKirim: document.getElementById("bmStatusKirim").value
  });
  saveState();
  renderAll();
  e.target.reset();
  showToast("Barang masuk berhasil dicatat!");
});

document.getElementById("formBarangKeluar").addEventListener("submit", (e) => {
  e.preventDefault();
  state.barangKeluar.unshift({
    id: "bk-" + Date.now(),
    tanggal: document.getElementById("bkTanggal").value,
    noInvoice: document.getElementById("bkNoInvoice").value,
    kodeProduk: document.getElementById("bkProduk").value,
    jumlah: Number(document.getElementById("bkJumlah").value),
    hargaSatuan: Number(document.getElementById("bkHarga").value),
    pembeli: document.getElementById("bkPembeli").value,
    tujuan: document.getElementById("bkTujuan").value,
    metode: document.getElementById("bkMetode").value,
    statusBayar: document.getElementById("bkStatusBayar").value,
    statusKirim: document.getElementById("bkStatusKirim").value,
    affiliateKode: document.getElementById("bkAffiliate").value
  });
  saveState();
  renderAll();
  e.target.reset();
  showToast("Penjualan / barang keluar berhasil dicatat!");
});

document.getElementById("formAffiliate").addEventListener("submit", (e) => {
  e.preventDefault();
  state.affiliates.push({
    kode: document.getElementById("affKode").value.trim(),
    nama: document.getElementById("affNama").value.trim(),
    kontak: document.getElementById("affKontak").value.trim()
  });
  saveState();
  renderAll();
  e.target.reset();
  showToast("Mitra affiliate ditambahkan!");
});

document.getElementById("formProduk").addEventListener("submit", (e) => {
  e.preventDefault();
  state.products.push({
    kode: document.getElementById("prodKode").value.trim(),
    nama: document.getElementById("prodNama").value.trim(),
    kategori: document.getElementById("prodKategori").value.trim(),
    stokAwal: Number(document.getElementById("prodStokAwal").value),
    hargaJual: Number(document.getElementById("prodHargaJual").value)
  });
  saveState();
  renderAll();
  e.target.reset();
  showToast("Produk baru ditambahkan!");
});

document.getElementById("formPemasok").addEventListener("submit", (e) => {
  e.preventDefault();
  state.suppliers.push({
    id: "SUP-" + Date.now(),
    nama: document.getElementById("supNama").value.trim(),
    kontak: document.getElementById("supKontak").value.trim()
  });
  saveState();
  renderAll();
  e.target.reset();
  showToast("Pemasok baru ditambahkan!");
});

document.getElementById("btnSaveOps").addEventListener("click", () => {
  state.biayaOperasional = Number(document.getElementById("setBiayaOps").value || 0);
  saveState();
  renderAll();
  showToast("Biaya operasional diperbarui!");
});

// Delete actions
window.deleteBM = (id) => {
  state.barangMasuk = state.barangMasuk.filter((x) => x.id !== id);
  saveState();
  renderAll();
  showToast("Data barang masuk dihapus.");
};

window.deleteBK = (id) => {
  state.barangKeluar = state.barangKeluar.filter((x) => x.id !== id);
  saveState();
  renderAll();
  showToast("Data barang keluar dihapus.");
};

window.deleteAffiliate = (kode) => {
  state.affiliates = state.affiliates.filter((x) => x.kode !== kode);
  saveState();
  renderAll();
  showToast("Mitra affiliate dihapus.");
};

window.deleteProduk = (kode) => {
  state.products = state.products.filter((x) => x.kode !== kode);
  saveState();
  renderAll();
  showToast("Produk dihapus.");
};

window.deletePemasok = (id) => {
  state.suppliers = state.suppliers.filter((x) => x.id !== id);
  saveState();
  renderAll();
  showToast("Pemasok dihapus.");
};

// Filter & Print
document.getElementById("btnApplyFilter").addEventListener("click", renderDashboardFilter);
document.getElementById("btnResetFilter").addEventListener("click", () => {
  document.getElementById("filterStartDate").value = "";
  document.getElementById("filterEndDate").value = "";
  document.getElementById("filterProduct").value = "ALL";
  renderDashboardFilter();
});

document.getElementById("selectInvoice").addEventListener("change", renderInvoice);
document.getElementById("selectPO").addEventListener("change", renderPO);
document.getElementById("btnPrintInvoice").addEventListener("click", () => window.print());
document.getElementById("btnPrintPO").addEventListener("click", () => window.print());
document.getElementById("btnApplyRekap").addEventListener("click", renderRekapPenjualan);
document.getElementById("btnResetRekap").addEventListener("click", () => {
  document.getElementById("rekapStartDate").value = "";
  document.getElementById("rekapEndDate").value = "";
  renderRekapPenjualan();
});
document.getElementById("btnPrintRekap").addEventListener("click", () => window.print());

// Backup & Reset
document.getElementById("btnExportData").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "patelqu-backup.json";
  a.click();
  showToast("Backup JSON berhasil diunduh!");
});

document.getElementById("btnResetData").addEventListener("click", () => {
  if (confirm("Kembalikan semua data ke data contoh awal PatelQu?")) {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    renderAll();
    showToast("Data berhasil direset.");
  }
});

// Set default dates
const today = new Date().toISOString().slice(0, 10);
document.getElementById("bmTanggal").value = today;
document.getElementById("bkTanggal").value = today;

renderAll();
