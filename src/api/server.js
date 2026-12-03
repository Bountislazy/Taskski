import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { AppError, BadRequestError, NotFoundError } from "../errors.js";
import { CatatanService } from "../services/CatatanService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HTML_PATH = path.resolve(__dirname, "../../public/index.html");

function kirimJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data, null, 2));
}

async function bacaJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
  }
  if (!raw.trim()) {
    throw new BadRequestError("Body request tidak boleh kosong.");
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new BadRequestError("Format JSON tidak valid.");
  }
}

export function createServer(catatan = new CatatanService()) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const { pathname } = url;

      if (req.method === "GET" && pathname === "/") {
        const html = await fs.readFile(HTML_PATH, "utf-8");
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(html);
        return;
      }

      if (req.method === "GET" && pathname === "/api/health") {
        kirimJson(res, 200, { success: true, status: "ok" });
        return;
      }

      if (req.method === "GET" && pathname === "/api/ringkasan") {
        kirimJson(res, 200, { success: true, data: catatan.ringkasan() });
        return;
      }

      if (req.method === "GET" && pathname === "/api/tugas") {
        const kategori = url.searchParams.get("kategori") || "";
        kirimJson(res, 200, { success: true, data: catatan.semua(kategori) });
        return;
      }

      if (req.method === "GET" && pathname.startsWith("/api/tugas/")) {
        const id = pathname.replace("/api/tugas/", "");
        kirimJson(res, 200, { success: true, data: catatan.cari(id).toJSON() });
        return;
      }

      if (req.method === "POST" && pathname === "/api/tugas") {
        const body = await bacaJson(req);
        kirimJson(res, 201, { success: true, data: catatan.tambah(body) });
        return;
      }

      if (req.method === "PATCH" && pathname.startsWith("/api/tugas/") && pathname.endsWith("/selesai")) {
        const id = pathname.replace("/api/tugas/", "").replace("/selesai", "");
        kirimJson(res, 200, { success: true, data: catatan.selesaikan(id) });
        return;
      }

      if (req.method === "DELETE" && pathname.startsWith("/api/tugas/")) {
        const id = pathname.replace("/api/tugas/", "");
        kirimJson(res, 200, { success: true, data: catatan.hapus(id) });
        return;
      }

      throw new NotFoundError(`Endpoint '${pathname}' tidak ditemukan.`);
    } catch (err) {
      if (err instanceof AppError) {
        kirimJson(res, err.statusCode, { success: false, error: err.message, status: err.statusCode });
        return;
      }
      console.error(err);
      kirimJson(res, 500, { success: false, error: "Terjadi kesalahan internal server.", status: 500 });
    }
  });
}
