import { BadRequestError, NotFoundError } from "../errors.js";
import { TugasHarian, TugasKuliah } from "../models/Tugas.js";

// Service sederhana memakai Map (daftar tugas) dan Array (riwayat aktivitas)
export class CatatanService {
  #tugasMap = new Map();
  #riwayat = [];
  #urut = 1;

  constructor(isiAwal = true) {
    if (isiAwal) {
      this.tambah({ kategori: "kuliah", judul: "Laporan OOP", prioritas: "tinggi", matkul: "PBO" });
      this.tambah({ kategori: "harian", judul: "Olahraga Sore", prioritas: "sedang", menit: 45 });
    }
  }

  #buatId() {
    while (true) {
      const id = `TGS-${this.#urut}`;
      this.#urut += 1;
      if (!this.#tugasMap.has(id)) {
        return id;
      }
    }
  }

  semua(kategori = "") {
    const hasil = [];
    for (const tugas of this.#tugasMap.values()) {
      const data = tugas.toJSON();
      if (!kategori || data.kategori === kategori) {
        hasil.push(data);
      }
    }
    return hasil;
  }

  cari(id) {
    const tugas = this.#tugasMap.get(String(id || "").toUpperCase());
    if (!tugas) {
      throw new NotFoundError(`Tugas '${id}' tidak ditemukan.`);
    }
    return tugas;
  }

  tambah(data) {
    if (!data || typeof data !== "object") {
      throw new BadRequestError("Data tugas harus berupa JSON object.");
    }

    const id = this.#buatId();
    const kategori = String(data.kategori || "harian").toLowerCase();
    let tugas;

    if (kategori === "kuliah") {
      tugas = new TugasKuliah(id, data.judul, data.prioritas, data.matkul || "Umum");
    } else if (kategori === "harian") {
      tugas = new TugasHarian(id, data.judul, data.prioritas, Number(data.menit) || 30);
    } else {
      throw new BadRequestError("Kategori harus 'harian' atau 'kuliah'.");
    }

    this.#tugasMap.set(tugas.id, tugas);
    this.#riwayat.push(`Tambah ${tugas.id}`);
    return tugas.toJSON();
  }

  selesaikan(id) {
    const tugas = this.cari(id);
    tugas.tandaiSelesai();
    this.#riwayat.push(`Selesai ${tugas.id}`);
    return tugas.toJSON();
  }

  hapus(id) {
    const tugas = this.cari(id);
    this.#tugasMap.delete(tugas.id);
    this.#riwayat.push(`Hapus ${tugas.id}`);
    return { terhapus: tugas.id };
  }

  ringkasan() {
    let selesai = 0;
    for (const tugas of this.#tugasMap.values()) {
      if (tugas.selesai) {
        selesai += 1;
      }
    }
    const total = this.#tugasMap.size;
    return {
      total,
      selesai,
      belum: total - selesai,
      riwayat: this.#riwayat.slice(-5),
    };
  }
}
