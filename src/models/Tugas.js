import { BadRequestError } from "../errors.js";

// Class induk: menerapkan Encapsulation (#private field + getter/setter)
export class Tugas {
  #id;
  #judul;
  #selesai;

  constructor(id, judul, prioritas = "sedang") {
    this.#id = id;
    this.#selesai = false;
    this.judul = judul;
    this.prioritas = prioritas;
  }

  get id() {
    return this.#id;
  }

  get judul() {
    return this.#judul;
  }

  set judul(nilai) {
    if (!nilai || nilai.trim() === "") {
      throw new BadRequestError("Judul tugas tidak boleh kosong.");
    }
    this.#judul = nilai.trim();
  }

  get selesai() {
    return this.#selesai;
  }

  tandaiSelesai() {
    this.#selesai = true;
  }

  hitungSkor() {
    switch (this.prioritas) {
      case "tinggi":
        return 30;
      case "sedang":
        return 20;
      default:
        return 10;
    }
  }

  toJSON() {
    return {
      id: this.#id,
      judul: this.#judul,
      prioritas: this.prioritas,
      selesai: this.#selesai,
      skor: this.hitungSkor(),
    };
  }
}

// Subclass 1: Inheritance (extends) + Polymorphism (override hitungSkor)
export class TugasHarian extends Tugas {
  constructor(id, judul, prioritas, menit = 30) {
    super(id, judul, prioritas);
    this.menit = menit;
  }

  hitungSkor() {
    return super.hitungSkor() + (this.menit >= 60 ? 10 : 5);
  }

  toJSON() {
    return { ...super.toJSON(), kategori: "harian", menit: this.menit };
  }
}

// Subclass 2: Inheritance + Polymorphism untuk tugas kuliah
export class TugasKuliah extends Tugas {
  constructor(id, judul, prioritas, matkul = "Umum") {
    super(id, judul, prioritas);
    this.matkul = matkul;
  }

  hitungSkor() {
    return super.hitungSkor() + 20;
  }

  toJSON() {
    return { ...super.toJSON(), kategori: "kuliah", matkul: this.matkul };
  }
}
