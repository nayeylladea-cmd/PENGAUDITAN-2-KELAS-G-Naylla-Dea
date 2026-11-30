# Analisis & Penjelasan Siklus Penjualan dan Penerimaan Kas
**Mata Kuliah:** Auditing 2 / Pengauditan Berbantuan Sistem Informasi  
**Topik Utama:** Audit Siklus Pendapatan (*Sales & Collection Cycle*), Pengujian Pengendalian (*Test of Controls*), dan Prosedur Substantif (*Substantive Tests*)

---

## 1. Pendahuluan & Gambaran Siklus
Siklus penjualan dan penerimaan kas (*Sales and Cash Receipts Cycle* / *Revenue Cycle*) mencakup seluruh rangkaian transaksi mulai dari penerimaan permintaan barang oleh pelanggan hingga kas diterima dan dibukukan ke dalam Buku Besar (*General Ledger*).

Dalam mata kuliah **Auditing 2**, siklus ini merupakan salah satu area berisiko audit tinggi (*significant risk*), terutama menyangkut:
- Risiko salah saji material atas pendapatan (*Revenue Recognition Risk / ISA 240 Fraud Risk*).
- Pisah batas transaksi (*cutoff*).
- Penilaian kolektibilitas piutang (*Valuation/Allowance for Doubtful Accounts*).

---

## 2. Penjelasan Rinci Per Tahapan & Pemetaan Pengendalian Internal (COSO)

Diagram alur transaksi di atas dibagi menjadi dua alur utama: **Alur Penjualan Kredit (Langkah 1–5)** dan **Alur Pelunasan Kas (Langkah 6–7)**.

```
[Customer Order] ──> [Sales Order] ──> [Credit Approval] ──> [Warehouse/Shipping]
                                                                     │
[General Ledger] <── [Sales Journal & AR Ledger] <── [Sales Invoice] <┘
       ▲
       │
[Cash Receipts & Bank Reconciliation] <── [Remittance & Payment]
```

---

### Tahap 1: Penerimaan Pesanan (*Customer Order*) & Pembuatan *Sales Order*
- **Aktivitas:** Pelanggan mengirimkan dokumen pesanan pembelian (*Customer PO*). Departemen Penjualan memverifikasi dan menerbitkan formulir bernomor urut tercetak (*prenumbered*) bernama **Sales Order (SO)**.
- **Asersi Manajemen Terkait:** *Occurrence* (Keterjadian) dan *Completeness* (Kelengkapan).
- **Fokus Audit & Pengendalian:**
  - Dokumen SO harus bernomor urut tercetak untuk memastikan tidak ada pesanan fiktif atau pesanan yang terlewat.
  - Pemisahan fungsi antara bagian penerimaan pesanan dan fungsi otorisasi kredit.

---

### Tahap 2: Otorisasi & Pengecekan Kredit (*Credit Check*)
- **Aktivitas:** Departemen Kredit memeriksa batas plafon (*credit limit*) dan histori pembayaran pelanggan sebelum pesanan diproses.
- **Dua Cabang Keputusan:**
  1. **Disetujui (*Approved*):** Order diteruskan ke gudang (*Shipping/Warehouse*).
  2. **Ditolak/Ditahan (*Hold/Cancelled*):** Order ditolak atau ditahan sampai pembeli membayar tunggakan lama atau menyediakan jaminan.
- **Asersi Manajemen Terkait:** *Valuation and Allocation* (Penilaian dan Alokasi Piutang).
- **Fokus Audit & Pengendalian:**
  - Mencegah timbulnya piutang macet (*Bad Debts*).
  - Auditor menguji apakah sistem secara otomatis mengunci (*system lock*) jika transaksi melampaui batas plafon kredit tanpa *override* berwenang.

---

### Tahap 3: Pengeluaran Barang & Dokumen Pengiriman (*Shipping & Bill of Lading*)
- **Aktivitas:** Bagian Gudang menyiapkan barang sesuai instruksi *Sales Order* yang telah diotorisasi, kemudian menyerahkannya ke kurir/bagian ekspedisi. Dokumen pengiriman (*Bill of Lading* / Surat Jalan / Konosemen) ditandatangani oleh penerima barang atau kurir.
- **Asersi Manajemen Terkait:** *Occurrence* (Penjualan hanya diakui jika barang benar-benar telah dikirim) dan *Cutoff* (Pisah Batas).
- **Fokus Audit:**
  - Bukti fisik pengiriman adalah syarat mutlak pengakuan penjualan (*FOB Shipping Point* vs. *FOB Destination*).
  - Auditor melakukan *vouching* dari jurnal penjualan ke dokumen pengiriman barang untuk mendeteksi *sales overstatement* (penjualan fiktif).

---

### Tahap 4 & 5: Penerbitan Faktur (*Billing*), Pencatatan Jurnal, & Posting Buku Besar
- **Aktivitas:**
  - Departemen Penagihan (*Billing*) mencocokkan dokumen (*three-way matching* internal: Customer Order, Sales Order, dan Bill of Lading) lalu menerbitkan **Faktur Penjualan (Sales Invoice)**.
  - Transaksi dicatat pada **Jurnal Penjualan** dan kartu piutang (**AR Subsidiary Ledger**).
  - Sistem/Akuntan memposting ringkasan jurnal ke **Buku Besar (General Ledger)**.
- **Jurnal Standar:**
  $$\text{Piutang Usaha (AR)} \quad (\text{Debit})$$
  $$\quad \text{Penjualan (Sales)} \quad (\text{Kredit})$$
  $$\quad \text{PPN Keluaran (jika ada)} \quad (\text{Kredit})$$
  *(Serta pencatatan beban pokok penjualan dan persediaan pada sistem perpetual).*
- **Asersi Manajemen Terkait:** *Accuracy* (Akurasi), *Completeness* (Kelengkapan), *Classification* (Klasifikasi).
- **Fokus Audit:**
  - Verifikasi harga jual dengan daftar harga resmi (*master price list*).
  - Rekonsiliasi berkala antara Buku Pembantu Piutang (*AR Sub-ledger*) dengan akun kontrol Piutang di Buku Besar (*General Ledger*).

---

### Tahap 6 & 7: Penerimaan Kas, Remittance Advice, dan Rekonsiliasi Bank
- **Aktivitas:** Pelanggan mentransfer pembayaran disertai bukti pembayaran (*remittance advice*). Bagian kasir menerima dan mencatat transaksi penerimaan kas, menyetorkan uang/cek ke bank harian, dan melakukan rekonsiliasi mutasi rekening koran.
- **Jurnal Standar:**
  $$\text{Kas / Bank} \quad (\text{Debit})$$
  $$\quad \text{Piutang Usaha (AR)} \quad (\text{Kredit})$$
- **Asersi Manajemen Terkait:** *Completeness* (Kas yang masuk tidak digelapkan/disembunyikan), *Cutoff*, dan *Occurrence*.
- **Fokus Audit & Pengendalian:**
  - Pencegahan kecurangan **Lapping** (penggelapan uang dari pelanggan A yang ditutupi oleh penerimaan uang dari pelanggan B secara bertahap).
  - Pemisahan fungsi (*Segregation of Duties - SOD*): Pihak yang memegang kas fisik/rekening (Kasir) dilarang mencatat ke kartu piutang pelanggan atau melakukan penyesuaian (*credit memo/write-off*).

---

## 3. Matriks Asersi Audit, Risiko Bawaan, dan Pengujian (Audit Matrix)

| Tahap Siklus | Asersi Utama | Risiko Bawaan (*Inherent Risk*) | Pengujian Pengendalian (*Test of Controls*) | Pengujian Substantif (*Substantive Procedures*) |
| :--- | :--- | :--- | :--- | :--- |
| **Otorisasi Kredit** | *Valuation & Allocation* | Penjualan kredit diberikan ke debitur tidak bonafide sehingga piutang tak tertagih melonjak. | Menguji sampel SO apakah memuat paraf/approval otorisasi batas kredit oleh manajer kredit. | Memeriksa kecukupan saldo Cadangan Kerugian Penurunan Nilai (CKPN / *Allowance for Doubtful Accounts*). |
| **Pengiriman Barang** | *Occurrence*, *Cutoff* | Barang dicatat terjual padahal belum dikirim (*premature revenue recognition* atau penjualan fiktif). | Mengamati dan menelusuri penomoran urut tercetak *Bill of Lading* / Surat Jalan. | Melakukan *vouching* dari jurnal penjualan ke dokumen pengiriman (*Shipping document*). |
| **Penagihan / Faktur** | *Accuracy*, *Completeness* | Kesalahan kalkulasi tarif/diskon, faktur ganda, atau faktur tidak diterbitkan. | Memeriksa konsistensi harga faktur dengan sistem *master price list* terotorisasi. | Mengirimkan surat konfirmasi piutang (*AR Confirmation*) kepada pelanggan. |
| **Penerimaan Kas** | *Completeness*, *Existence* | Praktik *lapping* kas, pencurian cek/kas oleh staf sebelum dibukukan. | Menguji pemisahan fungsi antara kasir dan staf pembukuan buku besar piutang. | Melakukan *Proof of Cash* dan memeriksa rekonsiliasi bank akhir periode secara independen. |

---

## 4. Prinsip Pemisahan Tugas (Segregation of Duties - SOD)

Dalam audit pengendalian internal, sistem ini dinilai kuat jika memenuhi 4 pemisahan pilar utama:
1. **Otorisasi (Authorization):** Bagian Kredit menyetujui transaksi, terpisah dari bagian Penjualan yang berorientasi pada target kuota komisi.
2. **Kustodi / Penyimpanan (Custody of Assets):** Bagian Gudang (*Warehouse*) memegang barang fisik; Kasir memegang kas/rekening. Keduanya tidak memiliki wewenang pembukuan.
3. **Pencatatan (Recording):** Departemen *Billing* dan *Accounting* mencatat transaksi ke jurnal dan buku pembantu piutang tanpa memiliki akses fisik ke kas atau gudang.
4. **Rekonsiliasi Independen:** Rekonsiliasi antara rekening bank dengan buku besar serta konfirmasi saldo piutang dilakukan oleh staf internal auditor atau akuntansi independen.

---

## 5. Ringkasan Evaluasi untuk Kertas Kerja Pemeriksaan (KKP)
Jika diagram ini disajikan dalam konteks ujian atau audit praktikum:
- Diagram mendemonstrasikan **alur sistem informasi akuntansi (SIA) yang memadai** dengan kontrol batas kredit di awal proses (*preventive control*).
- Titik audit paling rawan adalah persimpangan **Langkah 3 ke Langkah 4** (risiko salah saji periode pisah batas) dan **Langkah 6 ke 7** (risiko penyalahgunaan kas masuk / *cash misappropriation*).