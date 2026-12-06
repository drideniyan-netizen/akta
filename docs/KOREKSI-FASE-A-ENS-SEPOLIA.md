# KOREKSI FASE A — Rute Pendaftaran ENS Sepolia yang Benar

_Ditulis Manajer 6 Des 2026 ±00:50 WIB, sesudah owner membuktikan sendiri bahwa rute di OWNER-SIGNING-PACKAGE.md (Fase A) tidak bekerja. Builder WAJIB memakai rute ini; paket tanda tangan lama dinyatakan SALAH pada Fase A dan harus diperbarui._

## Yang terbukti salah (bukti empiris owner, 6 Des 00:25–00:38 WIB)

- `https://app.ens.domains/` menampilkan harga **"$8 / $8,01 per tahun"** untuk `navipal.eth` — itu harga **mainnet** (uang asli).
- Tetap mainnet sesudah: ganti jaringan MetaMask ke Sepolia (saldo 0,05 SepoliaETH terlihat), refresh halaman, disconnect lalu connect ulang. Tiga kali percobaan, hasil sama.
- Kesimpulan: aplikasi di `app.ens.domains` (versi sekarang) adalah aplikasi **mainnet**. JANGAN dipakai untuk pendaftaran Sepolia. Owner tidak menandatangani apa pun di halaman itu — tidak ada transaksi mainnet yang keluar.

## Rute yang benar (terverifikasi Manajer, 6 Des ±00:50 WIB)

**`https://sepolia.app.ens.domains/`** — instance aplikasi ENS untuk Sepolia:
- HTTP 200, judul "ENS App".
- Berkas JavaScript utamanya (`/assets/index-DrES268d.js`) memuat chain id **11155111** (= Sepolia).
- Alur yang sama seperti paket lama: cari `navipal.eth` → Register 1 tahun → commit → tunggu ±60 detik → register → Subdomains → buat `akta` → atur resolver ke Public Resolver.

**Kenapa harus jalur ini, bukan aplikasi ENSv2 (`app.ens.dev`):** pembaca AKTA (`src/chain.mjs`) membaca record mentah dari registry ENS **v1** Sepolia `0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e` (chain 11155111). Nama harus terdaftar di sistem v1 — aplikasi ENSv2 adalah registry berbeda dan record-nya tidak akan terbaca oleh verifikasi Gate-2.

## Pagar sebelum tanda tangan (untuk owner, dibaca sebelum klik apa pun)

- Halaman pendaftaran **TIDAK BOLEH** menampilkan harga "$". Biaya harus tampil dalam Sepolia ETH (kecil, dari saldo faucet 0,05 ETH).
- MetaMask harus di jaringan **Sepolia** dan alamat **0x1E8a…2c43**.
- Bila masih muncul "$", BERHENTI dan laporkan ke Manajer — jangan paksa.

## Status yang sudah terverifikasi (untuk Gate-2)

- Faucet: **0,05 ETH Sepolia** di dompet owner, terverifikasi on-chain 6 Des 00:12 WIB.
- `navipal.eth` di Sepolia: **belum terdaftar** (owner = alamat nol), terakhir dicek 6 Des 00:14 WIB — cek ulang sebelum dipakai.
- Naskah video demo entri solo: final di `akta/docs/VIDEO-SCRIPT.md` (siap untuk latihan + rekaman narasi owner besok).
- Repo minimal: `~/workspace/bug-bounty-navipal/akta/` (9 commit, 31 tes hijau).
- **Fakta waktu yang mengikat:** aturan beku §1.4 — blok resolusi = issuedBlock + 7.200 (±24 jam). Record `akta.x` (E1) baru bisa terbit ±7 Des dini hari, di sekitar jam submission. Gate-2 (6 Des 18:00) memverifikasi nama, komitmen, vonis, perubahan keadaan terpanggung, serta payload dan jalur tulis `akta.x` — bukan record-nya sendiri.
