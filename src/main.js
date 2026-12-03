import { createServer } from "./api/server.js";

const PORT = Number(process.env.PORT || 3000);
const server = createServer();

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Web Catatan Tugas aktif di http://localhost:${PORT}`);
});
