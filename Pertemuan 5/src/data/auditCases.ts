export type AnomalyId = 'inv18102' | 'bl14883' | 'inv18103' | 'inv18105';

export interface AjeOption {
  id: string;
  label: string;
  debit: string;
  credit: string;
  amount: number;
  isCorrect: boolean;
  feedback: string;
}

export interface AuditCase {
  id: AnomalyId;
  hotkey: '1' | '2' | '3' | '4';
  docNumber: string;
  customerName: string;
  department: string;
  categoryLabel: string;
  accentHex: string;
  badgeBg: string;
  badgeText: string;
  transactionValue: number;
  adjustmentValue: number;
  salesImpact: number;
  arImpact: number;
  summary: string;
  evidenceTitle: string;
  evidenceItems: Array<{ label: string; value: string }>;
  auditStandard: string;
  ajeCode: string;
  ajeOptions: AjeOption[];
  resolutionNote: string;
  focusTarget: [number, number, number];
  cameraOffset: [number, number, number];
}

export const AUDIT_CASES: AuditCase[] = [
  {
    id: 'inv18102',
    hotkey: '1',
    docNumber: 'INV-18102',
    customerName: 'PT Sentosa Retail',
    department: 'Zona Arsip & Konfirmasi',
    categoryLabel: 'Penjualan Fiktif',
    accentHex: '#ef4444',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-800',
    transactionValue: 450_000_000,
    adjustmentValue: 450_000_000,
    salesImpact: -450_000_000,
    arImpact: -450_000_000,
    summary:
      'Dicatat 28 Desember 2023 tanpa Surat Jalan (Bill of Lading). Pelanggan membantah pesanan melalui konfirmasi positif SA 505.',
    evidenceTitle: 'Temuan Pengujian Substantif & Konfirmasi Eksternal',
    evidenceItems: [
      { label: 'Tanggal Pencatatan', value: '28 Des 2023' },
      { label: 'Surat Jalan (BL)', value: 'Tidak Ditemukan' },
      { label: 'Konfirmasi SA 505', value: 'Dibantah Pelanggan' },
      { label: 'Nilai Tercatat', value: 'Rp 450.000.000' },
    ],
    auditStandard: 'SA 505 (Konfirmasi Eksternal) & Asersi Keterjadian',
    ajeCode: 'AJE-01',
    ajeOptions: [
      {
        id: 'opt-a',
        label: 'AJE-01A · Koreksi Penjualan Fiktif',
        debit: 'Penjualan',
        credit: 'Piutang Usaha',
        amount: 450_000_000,
        isCorrect: true,
        feedback:
          'Tepat! Karena tidak ada pengiriman barang dan pelanggan membantah pesanan, seluruh pengakuan penjualan dan piutang sebesar Rp 450.000.000 harus dibalik.',
      },
      {
        id: 'opt-b',
        label: 'AJE-01B · Pengakuan Piutang Tambahan',
        debit: 'Piutang Usaha',
        credit: 'Penjualan',
        amount: 450_000_000,
        isCorrect: false,
        feedback:
          'Keliru. Jurnal ini justru menambah saldo penjualan dan piutang yang sudah fiktif.',
      },
      {
        id: 'opt-c',
        label: 'AJE-01C · Pencadangan Kerugian Penuh',
        debit: 'Beban Kerugian Piutang',
        credit: 'Cadangan Kerugian Piutang',
        amount: 450_000_000,
        isCorrect: false,
        feedback:
          'Belum tepat. Transaksi fiktif melanggar asersi keterjadian (occurrence), bukan masalah kolektibilitas.',
      },
    ],
    resolutionNote:
      'AJE-01: Penjualan (Dr) / Piutang Usaha (Cr) Rp 450.000.000 telah diposting.',
    focusTarget: [-6, 1.2, -3.2],
    cameraOffset: [8.5, 6.2, 9.2],
  },
  {
    id: 'bl14883',
    hotkey: '2',
    docNumber: 'BL-14883',
    customerName: 'Toko Bintang Baru',
    department: 'Gudang & Pengiriman',
    categoryLabel: 'Unbilled Shipment',
    accentHex: '#f97316',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
    transactionValue: 180_000_000,
    adjustmentValue: 180_000_000,
    salesImpact: 180_000_000,
    arImpact: 180_000_000,
    summary:
      'Pengiriman fisik dilakukan 29 Desember 2023 (FOB Shipping Point), namun faktur penjualan belum diterbitkan hingga tutup buku.',
    evidenceTitle: 'Temuan Uji Pisah Batas (Cut-Off Test)',
    evidenceItems: [
      { label: 'Tanggal Surat Jalan', value: '29 Des 2023' },
      { label: 'Syarat Pengiriman', value: 'FOB Shipping Point' },
      { label: 'Status Faktur 2023', value: 'Belum Diterbitkan' },
      { label: 'Nilai Barang Dikirim', value: 'Rp 180.000.000' },
    ],
    auditStandard: 'PSAK 72 & Asersi Kelengkapan (Completeness)',
    ajeCode: 'AJE-02',
    ajeOptions: [
      {
        id: 'opt-a',
        label: 'AJE-02A · Pembalikan Penjualan',
        debit: 'Penjualan',
        credit: 'Piutang Usaha',
        amount: 180_000_000,
        isCorrect: false,
        feedback:
          'Keliru. Barang sudah berpindah kendali ke pembeli per 29 Desember 2023 sehingga pendapatan wajib diakui.',
      },
      {
        id: 'opt-b',
        label: 'AJE-02B · Pengakuan Penjualan Unbilled',
        debit: 'Piutang Usaha',
        credit: 'Penjualan',
        amount: 180_000_000,
        isCorrect: true,
        feedback:
          'Tepat! Dengan syarat FOB Shipping Point, kewajiban pelaksanaan terpenuhi saat barang dikirim 29 Desember 2023.',
      },
      {
        id: 'opt-c',
        label: 'AJE-02C · Pengakuan Pendapatan Diterima di Muka',
        debit: 'Kas',
        credit: 'Pendapatan Diterima di Muka',
        amount: 180_000_000,
        isCorrect: false,
        feedback:
          'Belum tepat. Belum ada kas diterima dan barang sudah dikirimkan ke Toko Bintang Baru.',
      },
    ],
    resolutionNote:
      'AJE-02: Piutang Usaha (Dr) / Penjualan (Cr) Rp 180.000.000 telah diposting.',
    focusTarget: [4.8, 1.4, 3.0],
    cameraOffset: [8.8, 6.5, 9.0],
  },
  {
    id: 'inv18103',
    hotkey: '3',
    docNumber: 'INV-18103',
    customerName: 'CV Megah Sentosa',
    department: 'Dept. Penagihan & AR',
    categoryLabel: 'Overprice',
    accentHex: '#eab308',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    transactionValue: 280_000_000,
    adjustmentValue: 80_000_000,
    salesImpact: -80_000_000,
    arImpact: -80_000_000,
    summary:
      'Ditagih Rp 14.000.000/unit untuk 20 unit (Rp 280 juta), melampaui Master Price List terotorisasi sebesar Rp 10.000.000/unit.',
    evidenceTitle: 'Temuan Uji Akurasi Harga Faktur',
    evidenceItems: [
      { label: 'Kuantitas Terkirim', value: '20 Unit' },
      { label: 'Harga Faktur', value: 'Rp 14.000.000 / unit' },
      { label: 'Master Price List', value: 'Rp 10.000.000 / unit' },
      { label: 'Selisih Lebih Tagih', value: 'Rp 80.000.000' },
    ],
    auditStandard: 'Asersi Akurasi & Pengendalian Master Price List',
    ajeCode: 'AJE-03',
    ajeOptions: [
      {
        id: 'opt-a',
        label: 'AJE-03A · Koreksi Selisih Overprice',
        debit: 'Penjualan',
        credit: 'Piutang Usaha',
        amount: 80_000_000,
        isCorrect: true,
        feedback:
          'Tepat! Selisih kelebihan tagih 20 unit × Rp 4.000.000 = Rp 80.000.000 dikoreksi agar piutang dan penjualan sesuai harga resmi.',
      },
      {
        id: 'opt-b',
        label: 'AJE-03B · Pembatalan Seluruh Faktur',
        debit: 'Penjualan',
        credit: 'Piutang Usaha',
        amount: 280_000_000,
        isCorrect: false,
        feedback:
          'Terlalu besar. Barang benar dikirim 20 unit; yang dikoreksi hanya selisih harga Rp 80.000.000, bukan nilai bruto Rp 280.000.000.',
      },
      {
        id: 'opt-c',
        label: 'AJE-03C · Penambahan Tagihan Penjualan',
        debit: 'Piutang Usaha',
        credit: 'Penjualan',
        amount: 80_000_000,
        isCorrect: false,
        feedback:
          'Keliru. Faktur sudah terlalu tinggi (overstated), sehingga tidak boleh ditambah lagi.',
      },
    ],
    resolutionNote:
      'AJE-03: Penjualan (Dr) / Piutang Usaha (Cr) Rp 80.000.000 telah diposting.',
    focusTarget: [5.0, 2.8, -3.2],
    cameraOffset: [9.0, 6.8, 9.2],
  },
  {
    id: 'inv18105',
    hotkey: '4',
    docNumber: 'INV-18105',
    customerName: 'PT Kirana Abadi',
    department: 'Dept. Penjualan & Kredit',
    categoryLabel: 'Over Limit',
    accentHex: '#a855f7',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
    transactionValue: 320_000_000,
    adjustmentValue: 50_000_000,
    salesImpact: 0,
    arImpact: -50_000_000,
    summary:
      'Transaksi Rp 320 juta diloloskan Manajer Penjualan meski melampaui limit kredit resmi, memicu risiko penurunan nilai piutang.',
    evidenceTitle: 'Temuan Kepatuhan Kredit & Penilaian Piutang',
    evidenceItems: [
      { label: 'Nilai Transaksi', value: 'Rp 320.000.000' },
      { label: 'Batas Kredit Resmi', value: 'Rp 200.000.000' },
      { label: 'Otorisasi Kredit', value: 'Override Manajer Sales' },
      { label: 'Estimasi Penurunan Nilai', value: 'Rp 50.000.000' },
    ],
    auditStandard: 'PSAK 71 (Expected Credit Loss) & Asersi Penilaian',
    ajeCode: 'AJE-04',
    ajeOptions: [
      {
        id: 'opt-a',
        label: 'AJE-04A · Penghapusan Penjualan Kredit',
        debit: 'Penjualan',
        credit: 'Piutang Usaha',
        amount: 320_000_000,
        isCorrect: false,
        feedback:
          'Keliru. Pengiriman dan pesanan sah terjadi; pelanggaran limit kredit memengaruhi estimasi kolektibilitas (penilaian), bukan pembatalan penjualan.',
      },
      {
        id: 'opt-b',
        label: 'AJE-04B · Pembentukan Cadangan Kerugian Piutang',
        debit: 'Beban Kerugian Piutang',
        credit: 'Cadangan Kerugian Piutang',
        amount: 50_000_000,
        isCorrect: true,
        feedback:
          'Tepat! Sesuai PSAK 71, eksposur kredit bermasalah diukur dengan membentuk Cadangan Kerugian Piutang sebesar Rp 50.000.000.',
      },
      {
        id: 'opt-c',
        label: 'AJE-04C · Pemulihan Cadangan Piutang',
        debit: 'Cadangan Kerugian Piutang',
        credit: 'Beban Kerugian Piutang',
        amount: 50_000_000,
        isCorrect: false,
        feedback:
          'Terbalik. Jurnal ini mengurangi cadangan kerugian piutang alih-alih membentuk penyisihan atas risiko gagal bayar.',
      },
    ],
    resolutionNote:
      'AJE-04: Beban Kerugian Piutang (Dr) / Cadangan Kerugian Piutang (Cr) Rp 50.000.000 telah diposting.',
    focusTarget: [-5.8, 1.1, 3.0],
    cameraOffset: [8.4, 6.2, 8.8],
  },
];

export function formatRupiah(value: number): string {
  const absVal = Math.abs(value);
  const formatted = new Intl.NumberFormat('id-ID').format(absVal);
  return value < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}
