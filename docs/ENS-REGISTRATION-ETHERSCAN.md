# Pendaftaran Sepolia TANPA aplikasi ENS — lembar langkah owner (Etherscan)

**Jalur yang teruji, 6 Des 2026 ~08:20 WIB.** Jalur aplikasi ENS (app.ens.domains)
PENSIUN pagi ini: halaman itu hanya melayani mainnet ($8,01/tahun, uang asli) —
owner berhenti di sana tanpa menandatangani apa pun, tanpa ada yang terpotong.
**Jangan buka app.ens.domains lagi untuk pendaftaran ini.** Semua langkah di bawah
berjalan di Sepolia Etherscan, yang tiap halamannya menampilkan "Sepolia" dan
tiap transaksi ditandatangani di MetaMask pada jaringan Sepolia.

**Dompet owner:** `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43` — saldo terverifikasi 0.05 ETH Sepolia
(blok 12279321). Biaya pendaftaran nama: **0.00312500000000349 ETH**
+ gas per transaksi (gas Sepolia kecil; total semua langkah jauh di bawah saldo).

**Aturan main:** MetaMask selalu di jaringan **Sepolia**; semua nilai ditempel
persis (copy-paste, jangan ketik ulang hash). Satu nilai rahasia di bawah ini
(**secret**) hanya untuk pendaftaran ini — simpan bersama hash transaksi.

---

## Langkah 1 — Commit (transaksi 1)

Buka: https://sepolia.etherscan.io/address/0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968#writeContract
Hubungkan dompet (tombol *Connect to Web3*, pastikan jaringan Sepolia).
Fungsi: **commit** — isi satu kolom:

| Kolom | Isi persis |
|---|---|
| commitment | `0xa2eb1b07d31fa43cc9dce7acaa164a2e4f709e5cda39e095ce74fbf73b213c8f` |

Klik *Write* → konfirmasi di MetaMask. Tunggu transaksi terkonfirmasi
(±15–30 detik). **Catat hash transaksi.**

## Langkah 2 — Tunggu 60 detik, lalu Register (transaksi 2)

Tunggu **minimal 60 detik** sesudah commit terkonfirmasi
(boleh lebih; batasnya 86400 detik = 24 jam, jadi tidak perlu
terburu-buru). Tetap di halaman yang sama. Fungsi: **register** — isi kolom-kolom
tuple `registration`:

| Kolom | Isi persis |
|---|---|
| label | `navipal` |
| owner | `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43` |
| duration | `31536000` |
| secret | `0xf239e99526deaa94bb672d31caefb75f73c43a5bbdc76f23aec961a5eee53f68` |
| resolver | `0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5` |
| data | `[]` (tulis persis dua kurung siku, artinya kosong) |
| reverseRecord | `0` |
| referrer | `0x0000000000000000000000000000000000000000000000000000000000000000` |

Di kolom **Value (ETH)** pada formulir tulis persis: **0.00312500000000349**
(ini harga sewa 1 tahun + premium 0). Klik *Write* → konfirmasi di MetaMask.
**Catat hash transaksi.** Sesudah terkonfirmasi, `navipal.eth` milik dompet owner.

## Langkah 3 — Subdomain akta (transaksi 3)

Buka: https://sepolia.etherscan.io/address/0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e#writeContract — hubungkan dompet (Sepolia).
Fungsi: **setSubnodeOwner** — isi:

| Kolom | Isi persis |
|---|---|
| node | `0x96c31bc4b2d0c5cb8a2bc7aa5162a4cde4470f27a35055dbd1f250f3519919cd` |
| label | `0x71bd41cb96324707aea6cfa91c29a9eeda803362cd0c4a565d94d02e17aa86f4` |
| owner | `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43` |

Klik *Write* → konfirmasi. **Catat hash transaksi.** Sekarang
`akta.navipal.eth` ada dan milik dompet owner.

## Langkah 4 — Resolver untuk akta (transaksi 4)

Tetap di halaman registry yang sama. Fungsi: **setResolver** — isi:

| Kolom | Isi persis |
|---|---|
| node | `0x7b217345ce7c378fab1998f95614e2a8031fd1441d9ad1e9dc984d71c9117f99` |
| resolver | `0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5` |

Klik *Write* → konfirmasi. **Catat hash transaksi.**

## Langkah 5 — Deploy token (tidak berubah)

Remix seperti di paket tanda tangan (Fase B): deploy `DemoToken.sol`,
catat **alamat kontrak token** — kirim ke Manajer, karena builder butuh
angka itu untuk menghitung nilai record.

## Langkah 6 — Tujuh record AKTA (transaksi 5–11)

Builder menghitung 7 nilai record begitu alamat token masuk dan mengirim
daftar tempelnya lewat Manajer. Untuk SETIAP record, buka:
https://sepolia.etherscan.io/address/0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5#writeContract — hubungkan dompet (Sepolia).
Fungsi: **setText** — isi:

| Kolom | Isi persis |
|---|---|
| node | `0x7b217345ce7c378fab1998f95614e2a8031fd1441d9ad1e9dc984d71c9117f99` |
| key | kunci record (mis. `akta.version`, `akta.c.1.artifact`, dst. — dari daftar builder) |
| value | nilai record (dari daftar builder) |

Klik *Write* → konfirmasi. **Satu record = satu transaksi** (7 transaksi
untuk 7 record: `akta.version`, lima `akta.c.1.*`, `akta.v.<id>`).
Catat ketujuh hash transaksi. Blok saat record vonis terkonfirmasi =
**issuedBlock** — resolusi jatuh pada issuedBlock + 7.200 (±24 jam).

## Langkah 7 — transferOwnership (tidak berubah)

Remix, fungsi `transferOwnership` pada DemoToken → alamat kedua demo:
`0x4119b162c81c8f23af1e108119e87c6f08756914` → Transact → konfirmasi. Catat hash transaksi.

## Langkah 8 — Record resolusi akta.x (transaksi 12, ±24 jam sesudah Langkah 6)

Builder mengirim waktu persis + satu nilai record begitu blok resolusi
tiba. Buka halaman resolver yang sama → fungsi **setText** → node
`0x7b217345ce7c378fab1998f95614e2a8031fd1441d9ad1e9dc984d71c9117f99` → key `akta.x.<id>` → value dari builder → *Write* →
konfirmasi. **Kirim hash transaksi + blok ke Manajer dan Red Team segera.**

---

## Verifikasi cepat sesudah tiap langkah (boleh dibaca siapa pun)

- Nama terdaftar: buka https://sepolia.etherscan.io/address/0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968#readContract → fungsi **available** →
  isi `navipal` → harus menjawab **false** (sudah terambil).
- Resolver & record: pembaca rantai repo (`src/chain.mjs`) atau
  sepolia.etherscan.io pada alamat kontrak di atas.

## Yang terverifikasi di balik lembar ini (6 Des ~08:20 WIB, dibaca langsung dari rantai Sepolia)

- Controller 0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968 adalah ETHRegistrarController terverifikasi
  Etherscan (v0.8.26), aktif — transaksi Commit/Register masuk tiap jam
  (7.312 transaksi total saat dicek). Dokumen ENS resmi
  (docs.ens.domains/learn/deployments, seksi Sepolia Legacy) mencantumkan
  alamat ini, registry 0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e, dan Public Resolver
  0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5.
- `navipal.eth` tersedia (available = true), belum ada record;
  harga sewa 1 tahun 0.00312500000000349 ETH (premium 0).
- Komitmen di atas dihitung dengan memanggil `makeCommitment` kontrak
  itu sendiri dengan tuple persis yang akan dipakai owner — jadi nilai
  commitment di Langkah 1 dijamin cocok dengan isian register di
  Langkah 2, asal semua kolom ditempel persis (khususnya **secret**,
  yang sama di kedua langkah… secret hanya dipakai di Langkah 2;
  Langkah 1 memakai commitment yang sudah mengandung secret itu).
- Perhatian: ABI controller Sepolia ini memakai struct Registration
  dengan `reverseRecord` bertipe **uint8** (isi 0) dan kolom
  **referrer** (isi nol 32-byte) — BUKAN bentuk 8-arg lama. Lembar ini
  sudah mengikuti bentuk itu; jangan ikuti contoh kode controller
  mainnet lama.
