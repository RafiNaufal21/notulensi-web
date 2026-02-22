"use client";

import React, { useEffect, useMemo, useState } from "react";
import { 
  Upload, 
  FileText, 
  Download, 
  Plus, 
  Trash2, 
  Calendar, 
  Clock, 
  MapPin, 
  User,
  Users,
  Target,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  Search,
  FileSpreadsheet,
  FileSignature,
  Edit3,
  ListChecks,
  BarChart3,
  PieChart,
  FolderOpen,
  Save,
  Printer,
  Eye,
  Settings,
  HelpCircle,
  Sparkles
} from "lucide-react";

type IkuOption = { kode: string; nama: string };

type DhType =
  | "RATIO_LIST"
  | "ZI_WBK"
  | "EDU_PROMO"
  | "TPSS"
  | "IPP"
  | "SAKIP"
  | "BERAKHLAK";

type DasarEntry = {
  kode: string;
  type: DhType | "";
  // ratio-based
  n: string;
  N: string;
  items_n: string[];
  items_N: string[];
  // single-value based
  tpss_tw: string;
  ipp_tw: string;
  sakip_tw: string;
  sbo_tw: string;
  // manual target (NEW FEATURE)
  target_thn: string; 
};

const SASARAN_LIST: string[] = [
  "Terwujudnya Penyediaan Data Dan Insight Statistik Kependudukan Dan Ketenagakerjaan Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Kesejahteraan Rakyat Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Ketahanan Sosial Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Tanaman Pangan, Hortikultura, Dan Perkebunan Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Peternakan, Perikanan, Dan Kehutanan Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Industri Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Distribusi Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Harga Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Keuangan, Teknologi Informasi, Dan Pariwisata Yang Berkualitas",
  "Terwujudnya Penyediaan Data Dan Insight Statistik Lintas Sektor Yang Berkualitas",
  "Tersedianya Data 5 Sasaran Visi Indonesia Emas dan 45 Indikator Utama Pembangunan",
  "Terwujudnya Kapasitas Tata Kelola Pemerintah Desa Untuk Menghasilkan Statistik Berkualitas",
  "Terwujudnya Penguatan Penyelenggaraan Pembinaan Statistik Sektoral Kementerian/Lembaga/Pemerintah Daerah",
  "Terwujudnya Layanan Edukasi Dan Promosi Statistik Yang Prima",
  "Terwujudnya Kemudahan Akses Data Bps",
  "Terwujudnya Dukungan Manajemen Pada Bps Provinsi Dan Bps Kabupaten/Kota",
  "Peningkatan Pembangunan Zona Integritas",
];

const UNIT_KERJA_OPTIONS: string[] = [
  "BPS Provinsi Sulawesi Tengah",
  "BPS Kabupaten Banggai Kepulauan",
  "BPS Kabupaten Banggai",
  "BPS Kabupaten Morowali",
  "BPS Kabupaten Poso",
  "BPS Kabupaten Donggala",
  "BPS Kabupaten Toli-toli",
  "BPS Kabupaten Buol",
  "BPS Kabupaten Parigi Moutong",
  "BPS Kabupaten Tojo Una-Una",
  "BPS Kabupaten Sigi",
  "BPS Kabupaten Banggai Laut",
  "BPS Kabupaten Morowali Utara",
  "BPS Kota Palu",
];

// Data mapping untuk unit kerja ke kota dan kepala satker
const UNIT_KERJA_MAPPING: Record<string, { kota: string; kepala: string }> = {
  "BPS Provinsi Sulawesi Tengah": { kota: "Palu", kepala: "Dr. Daryanto M.M" },
  "BPS Kabupaten Banggai Kepulauan": { kota: "Salakan", kepala: "Hendra Setiawan SST" },
  "BPS Kabupaten Banggai": { kota: "Luwuk", kepala: "Mohamad Rivani S.IP, M.M." },
  "BPS Kabupaten Morowali": { kota: "Bungku", kepala: "Gladius Alfonsus SST" },
  "BPS Kabupaten Poso": { kota: "Poso", kepala: "Purwaningsih S.ST, SE, M.Si" },
  "BPS Kabupaten Donggala": { kota: "Banawa", kepala: "Dr. Amriany Amir S.P, MP." },
  "BPS Kabupaten Toli-toli": { kota: "Tolitoli", kepala: "Sunu Hari Ismawan S.ST, M.Si" },
  "BPS Kabupaten Buol": { kota: "Buol", kepala: "Eduin Jurnalis S.Sos" },
  "BPS Kabupaten Parigi Moutong": { kota: "Parigi", kepala: "Jefrie wahido" },
  "BPS Kabupaten Tojo Una-Una": { kota: "Ampana", kepala: "Robert Andries Gabriel SE" },
  "BPS Kabupaten Sigi": { kota: "Sigi Biromaru", kepala: "Siswadi SST, M.Si." },
  "BPS Kabupaten Banggai Laut": { kota: "Banggai", kepala: "Ahmad SSos" },
  "BPS Kabupaten Morowali Utara": { kota: "Kolonodale", kepala: "Gladius Alfonsus SST" },
  "BPS Kota Palu": { kota: "Palu", kepala: "Agus Santoso SST, M.Si." },
};

function toIntSafe(s: string): number {
  const n = parseInt((s || "").trim(), 10);
  return Number.isFinite(n) ? n : 0;
}

function resizeArray(arr: string[], newLen: number): string[] {
  const len = Math.max(0, Math.min(50, newLen));
  if (arr.length === len) return arr;
  if (arr.length < len) return [...arr, ...Array.from({ length: len - arr.length }, () => "")];
  return arr.slice(0, len);
}

function formatTanggalIndo(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map((x) => parseInt(x, 10));
  if (!y || !m || !d) return "";
  const dt = new Date(y, m - 1, d);
  const months = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember",
  ];
  return `${d} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
}

function formatHariTanggalIndo(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map((x) => parseInt(x, 10));
  if (!y || !m || !d) return "";
  const dt = new Date(y, m - 1, d);
  const hari = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][dt.getDay()];
  return `${hari} / ${formatTanggalIndo(dateStr)}`;
}

export default function Page() {
  const backendBase = process.env.NEXT_PUBLIC_BACKEND_BASE || "http://localhost:8000";

  // ===== File Excel =====
  const [excelFile, setExcelFile] = useState<File | null>(null);

  // ===== IKU options =====
  const [ikuOptions, setIkuOptions] = useState<IkuOption[]>([]);
  const [ikuLoading, setIkuLoading] = useState(false);
  const [ikuError, setIkuError] = useState<string | null>(null);

  // ===== Bagian 1 =====
  const [tw, setTw] = useState<"I" | "II" | "III" | "IV">("IV");
  const [tahun, setTahun] = useState("2025");
  const [unitKerja, setUnitKerja] = useState("");
  const [agenda, setAgenda] = useState("Monitoring Capaian Kinerja");
  const [hariTanggalDate, setHariTanggalDate] = useState<string>(""); 
  const [waktu, setWaktu] = useState("");
  const [tempat, setTempat] = useState("");
  const [pimpinan, setPimpinan] = useState("");

  // ===== Dasar Hitung =====
  const [dasarEntries, setDasarEntries] = useState<DasarEntry[]>([]);

  // ===== Anggaran =====
  const [pagu, setPagu] = useState<string[]>(() => SASARAN_LIST.map(() => ""));
  const [realisasi, setRealisasi] = useState<string[]>(() => SASARAN_LIST.map(() => ""));

  // Upaya Efisiensi
  const [upayaEfisiensi, setUpayaEfisiensi] = useState("");

  // ===== Bagian 4 =====
  const [kotaTtd, setKotaTtd] = useState("");
  const [tanggalTtdDate, setTanggalTtdDate] = useState<string>(""); 
  const [namaKasatker, setNamaKasatker] = useState("");
  const [namaNotulis, setNamaNotulis] = useState("");

  // status
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Effect untuk autofill kota dan nama kepala satker berdasarkan unit kerja yang dipilih
  useEffect(() => {
    if (unitKerja && UNIT_KERJA_MAPPING[unitKerja]) {
      const data = UNIT_KERJA_MAPPING[unitKerja];
      setKotaTtd(data.kota);
      setNamaKasatker(data.kepala);
    }
  }, [unitKerja]);

  // Set kode yang sudah dipilih (untuk filtering dropdown)
  const selectedCodes = useMemo(() => new Set(dasarEntries.map((e) => e.kode).filter(Boolean)), [dasarEntries]);

  const totalPagu = useMemo(() => {
    const sum = pagu.reduce((acc, x) => acc + parseDigits(x), 0);
    return sum;
  }, [pagu]);

  const totalRealisasi = useMemo(() => {
    const sum = realisasi.reduce((acc, x) => acc + parseDigits(x), 0);
    return sum;
  }, [realisasi]);

  const persentaseRealisasi = useMemo(() => {
    if (totalPagu === 0) return 0;
    return (totalRealisasi / totalPagu) * 100;
  }, [totalPagu, totalRealisasi]);

  function parseDigits(s: string): number {
    const digits = (s || "").replace(/[^\d]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  async function fetchIkuOptions(file: File) {
    setIkuLoading(true);
    setIkuError(null);
    try {
      const fd = new FormData();
      fd.append("fra_excel", file);

      const res = await fetch(`${backendBase}/iku-options`, { method: "POST", body: fd });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Gagal load IKU options. Status ${res.status}. ${t}`);
      }

      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("Format response /iku-options tidak sesuai (harus list).");

      const opts: IkuOption[] = data
        .map((x: any) => ({ kode: String(x?.kode || "").trim(), nama: String(x?.nama || "").trim() }))
        .filter((x) => x.kode && x.nama)
        .sort((a, b) => a.kode.localeCompare(b.kode));

      setIkuOptions(opts);
      setSuccessMsg(`Berhasil memuat ${opts.length} IKU dari file Excel`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e: any) {
      setIkuError(e?.message || String(e));
      setIkuOptions([]);
    } finally {
      setIkuLoading(false);
    }
  }

  function onPickExcel(file: File | null) {
    setExcelFile(file);
    setErrorMsg(null);
    setSuccessMsg(null);
    setDasarEntries([]); 
    setIkuOptions([]);
    setIkuError(null);
    if (file) fetchIkuOptions(file);
  }

  function addDasarEntry() {
    setDasarEntries((prev) => [
      ...prev,
      {
        kode: "",
        type: "",
        n: "",
        N: "",
        items_n: [],
        items_N: [],
        tpss_tw: "",
        ipp_tw: "",
        sakip_tw: "",
        sbo_tw: "",
        target_thn: "",
      },
    ]);
  }

  function removeDasarEntry(idx: number) {
    setDasarEntries((prev) => prev.filter((_, i) => i !== idx));
  }
  
  function getDhType(kode: string): DhType | "" {
    const c = (kode || "").trim();

    const parts = c.split(".").map((x) => Number(x));
    if (parts.length === 4 && parts.every((x) => Number.isFinite(x))) {
      const [a, b, d, e] = parts;
      const t = a * 1e6 + b * 1e4 + d * 1e2 + e;
      const lo = 1 * 1e6 + 1 * 1e4 + 1 * 1e2 + 1;
      const hi = 1 * 1e6 + 4 * 1e4 + 1 * 1e2 + 3;
      if (t >= lo && t <= hi) return "RATIO_LIST";
    }

    if (c === "2.5.1.1") return "TPSS";
    if (c === "2.6.1.1") return "EDU_PROMO";
    if (c === "2.7.1.1") return "IPP";
    if (c === "3.2.4.1") return "SAKIP";
    if (c === "3.2.4.2") return "BERAKHLAK";
    if (c === "3.2.5.1") return "ZI_WBK";

    return "";
  }

  function updateEntry(idx: number, patch: Partial<DasarEntry>) {
    setDasarEntries((prev) =>
      prev.map((e, i) => {
        if (i !== idx) return e;
        const next = { ...e, ...patch };

        const nVal = toIntSafe(next.n);
        const NVal = toIntSafe(next.N);

        next.items_n = resizeArray(next.items_n || [], nVal);
        next.items_N = resizeArray(next.items_N || [], NVal);

        return next;
      })
    );
  }

  async function submitAndDownload(kind: "pdf" | "doc") {
    if (!excelFile) {
      setErrorMsg("Upload file Excel FRA dulu.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const fd = new FormData();
      fd.append("fra_excel", excelFile);

      fd.append("tw", tw);
      fd.append("tahun", tahun);
      fd.append("unit_kerja", unitKerja);
      fd.append("agenda", agenda);
      fd.append("hari_tanggal", formatHariTanggalIndo(hariTanggalDate));
      fd.append("waktu", waktu);
      fd.append("tempat", tempat);
      fd.append("pimpinan", pimpinan);

      const dasarMap: Record<string, any> = {};
      dasarEntries.forEach((e) => {
        const kode = (e.kode || "").trim();
        if (!kode) return;

        const tipe = e.type || getDhType(kode);
        
        // Common map structure
        let mapItem: any = {};

        if (tipe === "RATIO_LIST" || tipe === "ZI_WBK") {
          mapItem = {
            n: (e.n || "").trim(),
            N: (e.N || "").trim(),
            items_n: (e.items_n || []).map((x) => (x || "").trim()),
            items_N: (e.items_N || []).map((x) => (x || "").trim()),
          };
        } else if (tipe === "EDU_PROMO") {
          mapItem = {
            n: (e.n || "").trim(),
            N: (e.N || "").trim(),
          };
        } else if (tipe === "TPSS") {
          mapItem = { tpss_tw: (e.tpss_tw || "").trim() };
        } else if (tipe === "IPP") {
          mapItem = { ipp_tw: (e.ipp_tw || "").trim() };
        } else if (tipe === "SAKIP") {
          mapItem = { sakip_tw: (e.sakip_tw || "").trim() };
        } else if (tipe === "BERAKHLAK") {
          mapItem = { sbo_tw: (e.sbo_tw || "").trim() };
        }

        // Add Manual Target if exists
        // (Berlaku untuk IKU selain RATIO_LIST 1.1.1.1 - 1.4.1.3)
        if (tipe !== "RATIO_LIST") {
             mapItem.target_thn = (e.target_thn || "").trim();
        }

        dasarMap[kode] = mapItem;
      });

      fd.append(
        "dasar_hitung_json",
        Object.keys(dasarMap).length ? JSON.stringify(dasarMap) : ""
      );

      const rows = SASARAN_LIST.map((sasaran, i) => ({
        sasaran,
        pagu: pagu[i] || "",
        realisasi: realisasi[i] || "",
      }));
      fd.append("anggaran_rows_json", JSON.stringify(rows));

      fd.append("upaya_efisiensi", upayaEfisiensi);

      fd.append("kota_ttd", kotaTtd);
      fd.append("tanggal_ttd", formatTanggalIndo(tanggalTtdDate));
      fd.append("nama_kasatker", namaKasatker);
      fd.append("nama_notulis", namaNotulis);

      const url = kind === "pdf" ? `${backendBase}/generate-pdf` : `${backendBase}/generate-doc`;
      const res = await fetch(url, { method: "POST", body: fd });

      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Gagal generate ${kind.toUpperCase()}. Status ${res.status}. ${t}`);
      }

      const blob = await res.blob();
      const a = document.createElement("a");
      const objUrl = window.URL.createObjectURL(blob);
      a.href = objUrl;
      a.download = kind === "pdf" ? "notulensi.pdf" : "notulensi.doc";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(objUrl);
      
      setSuccessMsg(`Berhasil generate file ${kind.toUpperCase()}`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e: any) {
      setErrorMsg(e?.message || String(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header dengan dekorasi */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 py-6 shadow-lg">
        <div className="absolute inset-0 bg-grid-white/[0.1] bg-[length:16px_16px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/50 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Notulensi Generator</h1>
                  <p className="mt-1 text-blue-100">Versi Revisi - Mencegah duplikasi IKU, Input Target Manual, Font Embedded</p>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-sm">
                <Sparkles className="h-4 w-4" />
                <span>Generator Notulensi Cerdas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex items-center justify-between rounded-2xl bg-white/70 p-4 backdrop-blur-sm">
          {[
            { icon: Upload, label: "Upload Excel", color: "blue" },
            { icon: Edit3, label: "Isi Data", color: "indigo" },
            { icon: ListChecks, label: "Dasar Hitung", color: "purple" },
            { icon: DollarSign, label: "Anggaran", color: "green" },
            { icon: FileSignature, label: "Pengesahan", color: "amber" },
            { icon: Download, label: "Download", color: "red" },
          ].map((step, idx) => (
            <div key={idx} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div className={`rounded-xl bg-${step.color}-100 p-2 text-${step.color}-600`}>
                  <step.icon className="h-5 w-5" />
                </div>
                <span className="mt-1 text-xs font-medium text-slate-600">{step.label}</span>
              </div>
              {idx < 5 && <div className="mx-2 h-0.5 flex-1 bg-gradient-to-r from-slate-200 to-slate-300" />}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-10">
        {/* Upload Section */}
        <div className="mb-6 rounded-2xl bg-white/80 p-6 shadow-xl backdrop-blur-sm transition-all hover:shadow-2xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
                <Upload className="h-5 w-5 text-blue-600" />
                Upload File Excel FRA
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Pilih file .xlsx, lalu IKU dropdown akan otomatis ter-load.
              </p>
            </div>

            <label className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl">
              <input
                type="file"
                accept=".xlsx"
                className="hidden"
                onChange={(e) => onPickExcel(e.target.files?.[0] || null)}
              />
              <Upload className="h-4 w-4 transition-transform group-hover:-translate-y-1" />
              Upload .xlsx
              <div className="absolute inset-0 -translate-x-full transform bg-white/20 transition-transform group-hover:translate-x-0" />
            </label>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-700">
              <FileSpreadsheet className="h-5 w-5 text-green-600" />
              <span className="font-medium">File:</span>
              <span className="text-slate-600">{excelFile ? excelFile.name : "-"}</span>
            </div>
            
            {ikuLoading && (
              <div className="mt-2 flex items-center gap-2 text-slate-600">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                Loading IKU options…
              </div>
            )}
            
            {ikuError && (
              <div className="mt-2 flex items-center gap-2 text-red-600">
                <XCircle className="h-4 w-4" />
                {ikuError}
              </div>
            )}
            
            {successMsg && (
              <div className="mt-2 flex items-center gap-2 text-emerald-600">
                <CheckCircle className="h-4 w-4" />
                {successMsg}
              </div>
            )}
            
            {!ikuLoading && !ikuError && excelFile && ikuOptions.length > 0 && (
              <div className="mt-2 flex items-center gap-2 text-emerald-600">
                <CheckCircle className="h-4 w-4" />
                IKU options loaded: {ikuOptions.length} item.
              </div>
            )}
          </div>
        </div>

        {/* Bagian 1 - Header */}
        <Section 
          title="2) Bagian 1 — Header" 
          desc="Isi identitas rapat."
          defaultOpen={true}
          icon={<User className="h-5 w-5" />}
        >
          <div className="grid gap-6 md:grid-cols-3">
            <Field label="Triwulan (TW)" icon={<Calendar className="h-4 w-4" />}>
              <select
                value={tw}
                onChange={(e) => setTw(e.target.value as any)}
                className={inputCls}
              >
                <option value="I">I (Jan - Mar)</option>
                <option value="II">II (Apr - Jun)</option>
                <option value="III">III (Jul - Sep)</option>
                <option value="IV">IV (Okt - Des)</option>
              </select>
            </Field>

            <Field label="Tahun" icon={<Calendar className="h-4 w-4" />}>
              <select
                value={tahun}
                onChange={(e) => setTahun(e.target.value)}
                className={inputCls}
              >
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </Field>

            <div className="md:col-span-3">
              <Field label="Unit Kerja" icon={<Users className="h-4 w-4" />}>
                <Combobox
                  value={unitKerja}
                  onChange={setUnitKerja}
                  options={UNIT_KERJA_OPTIONS}
                  placeholder="Pilih Unit Kerja (ketik untuk mencari)"
                />
              </Field>
            </div>

            <div className="md:col-span-3">
              <Field label="Agenda" icon={<Target className="h-4 w-4" />}>
                <input value={agenda} onChange={(e) => setAgenda(e.target.value)} className={inputCls} />
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="Hari/Tanggal" icon={<Calendar className="h-4 w-4" />}>
                <input
                  type="date"
                  value={hariTanggalDate}
                  onChange={(e) => setHariTanggalDate(e.target.value)}
                  className={inputCls}
                />
                {hariTanggalDate && (
                  <div className="mt-1 rounded-lg bg-blue-50 p-2 text-xs text-blue-700">
                    <span className="font-medium">Output:</span> {formatHariTanggalIndo(hariTanggalDate)}
                  </div>
                )}
              </Field>
            </div>

            <Field label="Waktu" icon={<Clock className="h-4 w-4" />}>
              <input
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                placeholder="contoh: 09.30 - 11.00 WITA"
                className={inputCls}
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Tempat" icon={<MapPin className="h-4 w-4" />}>
                <input value={tempat} onChange={(e) => setTempat(e.target.value)} className={inputCls} />
              </Field>
            </div>

            <Field label="Pimpinan Rapat" icon={<User className="h-4 w-4" />}>
              <input value={pimpinan} onChange={(e) => setPimpinan(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Section>

        {/* Dasar Hitung */}
        <Section 
          title="3) Bagian 2.1 — Dasar Hitung (IKU tertentu)"
          desc="Tambah IKU → pilih dari dropdown (IKU yang sudah dipilih akan hilang dari opsi)."
          defaultOpen={true}
          icon={<BarChart3 className="h-5 w-5" />}
        >
          <div className="space-y-4">
            {dasarEntries.map((e, idx) => {
              const selectedOption = ikuOptions.find((o) => o.kode === e.kode);
              const tipe = e.type || getDhType(e.kode);

              const availableOptions = ikuOptions.filter(opt => {
                 return !selectedCodes.has(opt.kode) || opt.kode === e.kode;
              });

              const setKode = (nextKode: string) => {
                const nextType = getDhType(nextKode);
                updateEntry(idx, {
                  kode: nextKode,
                  type: nextType,
                  n: "",
                  N: "",
                  items_n: [],
                  items_N: [],
                  tpss_tw: "",
                  ipp_tw: "",
                  sakip_tw: "",
                  sbo_tw: "",
                  target_thn: "",
                });
              };

              const renderSingleValue = (label: string, field: "tpss_tw" | "ipp_tw" | "sakip_tw" | "sbo_tw") => (
                <Field label={label}>
                  <input
                    value={(e as any)[field] ?? ""}
                    onChange={(ev) => updateEntry(idx, { [field]: ev.target.value } as any)}
                    placeholder="Contoh: 78.10"
                    className={inputCls}
                  />
                </Field>
              );

              const renderTargetManual = () => (
                 <Field label="Target Tahun Berjalan (Manual)" icon={<Target className="h-4 w-4" />}>
                    <input
                      value={e.target_thn}
                      onChange={(ev) => updateEntry(idx, { target_thn: ev.target.value })}
                      placeholder="Masukkan target (angka/persen)"
                      className={inputCls}
                    />
                 </Field>
              );

              return (
                <div key={idx} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-lg transition-all hover:shadow-xl">
                  {/* Status badge */}
                  {e.kode && (
                    <div className="absolute right-0 top-0 rounded-bl-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1 text-xs font-medium text-white">
                      {tipe}
                    </div>
                  )}
                  
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <Field label="Pilih IKU untuk Dasar Hitung">
                          <select
                            value={e.kode}
                            onChange={(ev) => setKode(ev.target.value)}
                            className={`${inputCls} pr-8`}
                          >
                            <option value="">-- Pilih IKU --</option>
                            {availableOptions.map((opt) => (
                              <option key={opt.kode} value={opt.kode}>
                                {opt.kode} — {opt.nama}
                              </option>
                            ))}
                          </select>
                          {selectedOption && (
                            <div className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                              {selectedOption.nama}
                            </div>
                          )}
                        </Field>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeDasarEntry(idx)}
                        className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition-all hover:bg-red-100 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </button>
                    </div>

                    {!e.kode ? (
                      <div className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-600">
                        <AlertCircle className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                        Pilih IKU terlebih dahulu untuk menampilkan field input dasar hitung.
                      </div>
                    ) : (
                      <div className="grid gap-6">
                        {(tipe === "RATIO_LIST" || tipe === "ZI_WBK") && (
                          <>
                            <div className="grid gap-4 md:grid-cols-2">
                              <Field label="n (jumlah yang memenuhi)">
                                <input
                                  value={e.n}
                                  onChange={(ev) => {
                                    const n = ev.target.value;
                                    updateEntry(idx, {
                                      n,
                                      items_n: Array.from({ length: Math.max(0, Number(n) || 0) }, () => ""),
                                    });
                                  }}
                                  placeholder="Contoh: 3"
                                  className={inputCls}
                                  inputMode="numeric"
                                />
                              </Field>
                              <Field label="N (jumlah total)">
                                <input
                                  value={e.N}
                                  onChange={(ev) => {
                                    const N = ev.target.value;
                                    updateEntry(idx, {
                                      N,
                                      items_N: Array.from({ length: Math.max(0, Number(N) || 0) }, () => ""),
                                    });
                                  }}
                                  placeholder="Contoh: 5"
                                  className={inputCls}
                                  inputMode="numeric"
                                />
                              </Field>
                            </div>
                            
                            {tipe === "ZI_WBK" && renderTargetManual()}

                            <div className="grid gap-6 md:grid-cols-2">
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                  <ListChecks className="h-4 w-4 text-blue-600" />
                                  Daftar untuk n
                                </div>
                                <div className="space-y-2">
                                  {e.items_n.length === 0 ? (
                                    <div className="rounded-lg bg-slate-50 p-3 text-center text-sm text-slate-500">
                                      Isi n untuk memunculkan daftar input.
                                    </div>
                                  ) : (
                                    e.items_n.map((val, i) => (
                                      <input
                                        key={i}
                                        value={val}
                                        onChange={(ev) => {
                                          const next = [...e.items_n];
                                          next[i] = ev.target.value;
                                          updateEntry(idx, { items_n: next });
                                        }}
                                        placeholder={`Item ${i + 1}`}
                                        className={inputCls}
                                      />
                                    ))
                                  )}
                                </div>
                              </div>

                              <div className="space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                  <ListChecks className="h-4 w-4 text-indigo-600" />
                                  Daftar untuk N
                                </div>
                                <div className="space-y-2">
                                  {e.items_N.length === 0 ? (
                                    <div className="rounded-lg bg-slate-50 p-3 text-center text-sm text-slate-500">
                                      Isi N untuk memunculkan daftar input.
                                    </div>
                                  ) : (
                                    e.items_N.map((val, i) => (
                                      <input
                                        key={i}
                                        value={val}
                                        onChange={(ev) => {
                                          const next = [...e.items_N];
                                          next[i] = ev.target.value;
                                          updateEntry(idx, { items_N: next });
                                        }}
                                        placeholder={`Item ${i + 1}`}
                                        className={inputCls}
                                      />
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {tipe === "EDU_PROMO" && (
                          <div className="grid gap-4 md:grid-cols-2">
                            <Field label="n (jumlah kegiatan tepat sasaran & tepat waktu)">
                              <input
                                value={e.n}
                                onChange={(ev) => updateEntry(idx, { n: ev.target.value })}
                                placeholder="Contoh: 18"
                                className={inputCls}
                                inputMode="numeric"
                              />
                            </Field>
                            <Field label="N (jumlah kegiatan yang dirancang di awal tahun berjalan)">
                              <input
                                value={e.N}
                                onChange={(ev) => updateEntry(idx, { N: ev.target.value })}
                                placeholder="Contoh: 30"
                                className={inputCls}
                                inputMode="numeric"
                              />
                            </Field>
                            {renderTargetManual()}
                          </div>
                        )}

                        {tipe === "TPSS" && (
                           <>
                             {renderSingleValue("Nilai TPSS TW berjalan", "tpss_tw")}
                             {renderTargetManual()}
                           </>
                        )}
                        {tipe === "IPP" && (
                           <>
                            {renderSingleValue("Nilai IPP TW berjalan", "ipp_tw")}
                            {renderTargetManual()}
                           </>
                        )}
                        {tipe === "SAKIP" && (
                           <>
                             {renderSingleValue("Nilai SAKIP TW berjalan", "sakip_tw")}
                             {renderTargetManual()}
                           </>
                        )}
                        {tipe === "BERAKHLAK" && (
                           <>
                             {renderSingleValue("Nilai SBO TW berjalan (Indeks Implementasi BerAKHLAK)", "sbo_tw")}
                             {renderTargetManual()}
                           </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={addDasarEntry}
              disabled={!excelFile || ikuLoading || ikuOptions.length === 0}
              className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:hover:scale-100"
            >
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              Tambah IKU Dasar Hitung
              <div className="absolute inset-0 -translate-x-full transform bg-white/20 transition-transform group-hover:translate-x-0" />
            </button>
          </div>
        </Section>

        {/* Anggaran */}
        <Section 
          title="4) Bagian 3 — Anggaran (multi-baris)"
          desc="Input pagu dan realisasi anggaran per sasaran kegiatan"
          defaultOpen={true}
          icon={<DollarSign className="h-5 w-5" />}
        >
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-600">Total Pagu</p>
                    <p className="text-2xl font-bold text-blue-700">{formatRupiah(totalPagu)}</p>
                  </div>
                  <div className="rounded-full bg-blue-100 p-3">
                    <DollarSign className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>
              
              <div className="rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-600">Total Realisasi</p>
                    <p className="text-2xl font-bold text-green-700">{formatRupiah(totalRealisasi)}</p>
                  </div>
                  <div className="rounded-full bg-green-100 p-3">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
              
              <div className="rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-600">Persentase</p>
                    <p className="text-2xl font-bold text-purple-700">{persentaseRealisasi.toFixed(2)}%</p>
                  </div>
                  <div className="rounded-full bg-purple-100 p-3">
                    <PieChart className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Tabel Anggaran */}
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="max-h-[500px] overflow-auto">
                <table className="min-w-[900px] w-full">
                  <thead className="sticky top-0 bg-gradient-to-r from-slate-100 to-slate-200">
                    <tr>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700">Sasaran Kegiatan</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700">Pagu (Rp)</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700">Realisasi (Rp)</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SASARAN_LIST.map((sas, i) => {
                      const nilaiPagu = parseDigits(pagu[i]);
                      const nilaiRealisasi = parseDigits(realisasi[i]);
                      const persen = nilaiPagu > 0 ? (nilaiRealisasi / nilaiPagu * 100).toFixed(1) : "0.0";
                      
                      return (
                        <tr key={i} className="border-t border-slate-200 hover:bg-slate-50">
                          <td className="p-4 align-top text-sm text-slate-600">{sas}</td>
                          <td className="p-4">
                            <input
                              value={pagu[i]}
                              onChange={(e) => {
                                const next = [...pagu];
                                next[i] = e.target.value;
                                setPagu(next);
                              }}
                              placeholder="0"
                              className={`${inputCls} w-40`}
                              inputMode="numeric"
                            />
                          </td>
                          <td className="p-4">
                            <input
                              value={realisasi[i]}
                              onChange={(e) => {
                                const next = [...realisasi];
                                next[i] = e.target.value;
                                setRealisasi(next);
                              }}
                              placeholder="0"
                              className={`${inputCls} w-40`}
                              inputMode="numeric"
                            />
                          </td>
                          <td className="p-4 text-sm font-medium">
                            <span className={`rounded-full px-2 py-1 ${
                              parseFloat(persen) >= 80 ? 'bg-green-100 text-green-700' :
                              parseFloat(persen) >= 50 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {persen}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4">
              <Field label="Upaya Efisiensi sampai dengan Triwulan Berjalan (multiline)" icon={<Edit3 className="h-4 w-4" />}>
                <textarea
                  value={upayaEfisiensi}
                  onChange={(e) => setUpayaEfisiensi(e.target.value)}
                  className={`${inputCls} min-h-[140px] resize-y`}
                  placeholder="Tuliskan upaya efisiensi yang telah dilakukan..."
                />
              </Field>
            </div>
          </div>
        </Section>

        {/* TTD */}
        <Section 
          title="5) Bagian 4 — Pengesahan/TTD" 
          desc="Tanggal otomatis diformat sesuai template notulensi."
          defaultOpen={true}
          icon={<FileSignature className="h-5 w-5" />}
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Kota" icon={<MapPin className="h-4 w-4" />}>
              <input 
                value={kotaTtd} 
                onChange={(e) => setKotaTtd(e.target.value)} 
                className={inputCls} 
                placeholder="Otomatis terisi berdasarkan unit kerja"
              />
            </Field>
            <Field label="Tanggal" icon={<Calendar className="h-4 w-4" />}>
              <input
                type="date"
                value={tanggalTtdDate}
                onChange={(e) => setTanggalTtdDate(e.target.value)}
                className={inputCls}
              />
              {tanggalTtdDate && (
                <div className="mt-1 rounded-lg bg-blue-50 p-2 text-xs text-blue-700">
                  Output: {formatTanggalIndo(tanggalTtdDate)}
                </div>
              )}
            </Field>
            <Field label="Nama Kepala Satker" icon={<User className="h-4 w-4" />}>
              <input 
                value={namaKasatker} 
                onChange={(e) => setNamaKasatker(e.target.value)} 
                className={inputCls}
                placeholder="Otomatis terisi berdasarkan unit kerja"
              />
            </Field>
            <Field label="Nama Notulis" icon={<Users className="h-4 w-4" />}>
              <input value={namaNotulis} onChange={(e) => setNamaNotulis(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Section>

        {/* Action Buttons */}
        <section className="mt-6 rounded-2xl bg-white/80 p-6 shadow-xl backdrop-blur-sm">
          <div className="flex flex-col gap-4 md:flex-row">
            <button
              onClick={() => submitAndDownload("pdf")}
              disabled={submitting}
              className="group relative flex-1 overflow-hidden rounded-xl bg-gradient-to-r from-red-600 to-pink-600 px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:hover:scale-100"
            >
              <div className="absolute inset-0 -translate-x-full transform bg-white/20 transition-transform group-hover:translate-x-0" />
              <span className="relative flex items-center justify-center gap-2">
                {submitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <FileText className="h-5 w-5" />
                    Generate & Download PDF
                  </>
                )}
              </span>
            </button>

            <button
              onClick={() => submitAndDownload("doc")}
              disabled={submitting}
              className="group relative flex-1 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:hover:scale-100"
            >
              <div className="absolute inset-0 -translate-x-full transform bg-white/20 transition-transform group-hover:translate-x-0" />
              <span className="relative flex items-center justify-center gap-2">
                {submitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Generating Word...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-5 w-5" />
                    Generate & Download Word (.doc)
                  </>
                )}
              </span>
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              <XCircle className="h-5 w-5 flex-shrink-0" />
              {errorMsg}
            </div>
          )}
          
          {successMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-600">
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
              {successMsg}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-white/50 py-4 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-center text-xs text-slate-500">
            Notulensi Generator v2.0 - Didesain untuk kebutuhan internal BPS
          </p>
        </div>
      </div>
    </div>
  );
}

function Combobox({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return options;
    return options.filter((o) => o.toLowerCase().includes(qq));
  }, [q, options]);

  useEffect(() => {
    if (!open) setQ("");
  }, [open, value]);

  return (
    <div className="relative">
      <div className="relative">
        <input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className={`${inputCls} pr-10`}
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="absolute inset-y-0 right-2 my-auto flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <>
          <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="border-b border-slate-200 bg-slate-50 p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari unit kerja..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-400"
                  autoFocus
                />
              </div>
            </div>
            <div className="max-h-64 overflow-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-3 py-8 text-center text-sm text-slate-500">
                  <Search className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  Tidak ada hasil ditemukan.
                </div>
              ) : (
                filtered.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                      setQ("");
                    }}
                    className={`w-full rounded-xl px-4 py-3 text-left text-sm transition-colors hover:bg-blue-50 ${
                      opt === value ? "bg-blue-50 font-medium text-blue-700" : "text-slate-700"
                    }`}
                  >
                    {opt}
                  </button>
                ))
              )}
            </div>
            <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <kbd className="rounded bg-slate-200 px-2 py-0.5">↑↓</kbd> Navigasi
                <kbd className="rounded bg-slate-200 px-2 py-0.5">Enter</kbd> Pilih
                <kbd className="rounded bg-slate-200 px-2 py-0.5">Esc</kbd> Tutup
              </span>
            </div>
          </div>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
        </>
      )}
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen = true,
  desc,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  desc?: string;
  icon?: React.ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group mb-6 overflow-hidden rounded-2xl bg-white/80 shadow-lg backdrop-blur-sm transition-all hover:shadow-2xl"
    >
      <summary className="cursor-pointer list-none select-none bg-gradient-to-r from-slate-50 to-white px-6 py-5 transition-colors hover:from-blue-50">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {icon && <div className="text-blue-600">{icon}</div>}
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
              {desc && <p className="mt-1 text-sm text-slate-600">{desc}</p>}
            </div>
          </div>
          <ChevronDown className="h-5 w-5 text-slate-400 transition-transform group-open:rotate-180" />
        </div>
      </summary>
      <div className="px-6 pb-6 pt-4">{children}</div>
    </details>
  );
}

function Field({ label, children, icon }: { label: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
        {icon && <span className="text-slate-500">{icon}</span>}
        {label}
      </div>
      <div>{children}</div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-100 hover:border-slate-300";

function formatRupiah(n: number): string {
  const s = n.toLocaleString("id-ID");
  return `Rp ${s.replace(/,/g, ".")}`;
}