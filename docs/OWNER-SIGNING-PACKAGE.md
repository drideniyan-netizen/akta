# Paket Tanda Tangan Owner — AKTA solo, Sepolia (SATU paket, bukan tetesan)

**Untuk:** owner (dompet `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43`).
**Sudah selesai:** faucet — 0,05 ETH Sepolia terverifikasi on-chain oleh
Manajer dan oleh pembaca rantai repo ini (blok Sepolia 12.277.154 saat
paket ditulis). Saldo itu jauh lebih dari cukup untuk semua langkah di
bawah; semuanya testnet, tanpa uang sungguhan.
**Total transaksi tanda tangan owner: 8** (7 bila resolver sudah publik).
**Perkiraan waktu duduk owner: ±25–35 menit** untuk Fase A–D; Fase E
satu transaksi lagi ±24 jam sesudahnya.
**Aturan main:** pastikan MetaMask selalu di jaringan **Sepolia**;
setiap nilai ditempel persis (copy-paste, jangan ketik ulang hash).

---

## FASE A — Nama ENS (3–4 transaksi)

1. Buka **https://app.ens.domains/** → hubungkan dompet → jaringan Sepolia.
2. Cari `navipal.eth` → **Register** (durasi 1 tahun):
   - Transaksi 1: *commit* → konfirmasi di MetaMask.
   - Tunggu ±60 detik (hitungan mundur di layar) →
   - Transaksi 2: *register* → konfirmasi.
3. Buka **https://app.ens.domains/name/navipal.eth** → tab **Subdomains**
   → **New subdomain** → isi `akta` → simpan.
   - Transaksi 3: buat subdomain `akta.navipal.eth`.
4. Buka profil `akta.navipal.eth` → periksa **Resolver** = *Public
   Resolver*. Bila belum: Edit → pilih Public Resolver → simpan.
   - Transaksi 4 (hanya bila perlu): set resolver.

**Laporkan ke Manajer:** "nama siap" (hash transaksi bila mudah disalin).

## FASE B — Token subjek demo (1 transaksi)

1. Buka **https://remix.ethereum.org** → buat berkas `DemoToken.sol` →
   tempel isi `contracts/DemoToken.sol` dari repo ini (Manajer meneruskan
   berkasnya).
2. **Compile** (Solidity 0.8.20 atau lebih baru, tanpa error).
3. **Deploy & Run** → Environment: *Injected Provider – MetaMask*
   (pastikan Sepolia) → **Deploy** → konfirmasi.
   - Transaksi 5: deploy `DemoToken`.

**Laporkan ke Manajer:** **alamat kontrak token** yang muncul di
*Deployed Contracts* — satu-satunya angka yang builder butuhkan dari fase
ini.

## FASE C — Semua record AKTA dalam SATU simpan (1 transaksi)

Builder menghitung 7 nilai record (akta.version, lima akta.c.1.*,
akta.v.<id>) begitu alamat token masuk — blok penerbitan dibaca langsung
dari rantai saat itu — dan mengirim daftar tempelnya lewat Manajer.

1. Buka profil `akta.navipal.eth` di aplikasi ENS → **Records** →
   **Text records** → tambahkan ke-7 record persis seperti daftar.
2. **Save** → konfirmasi.
   - Transaksi 6: penerbitan komitmen + vonis.

**Laporkan ke Manajer:** hash transaksi.

## FASE D — Perubahan keadaan terpanggung (1 transaksi)

Di Remix, pada kontrak `DemoToken` yang sudah ter-deploy:

1. Fungsi **transferOwnership** → isi alamat kedua demo:
   `0x4119b162c81c8f23af1e108119e87c6f08756914`
2. **Transact** → konfirmasi.
   - Transaksi 7: himpunan otoritas token berpindah — inilah perubahan
     variabel tersegel yang dibaca kaki keadaan aturan resolusi.

**Laporkan ke Manajer:** hash transaksi. Sesudah ini, sisi on-chain
tinggal satu langkah, dan ia terkunci waktu oleh aturan beku.

## FASE E — Record resolusi akta.x (±24 jam sesudah Fase C; 1 transaksi)

Aturan beku §1.4: blok resolusi = blok penerbitan vonis + 7.200 blok
(±24 jam). Builder mengirim **waktu persis + satu nilai record** begitu
bloknya tiba.

1. Profil `akta.navipal.eth` → **Records** → tambahkan record
   `akta.x.<id>` dengan nilai yang dikirim → **Save** → konfirmasi.
   - Transaksi 8: penerbitan resolusi (E1).
2. **Kirim hash transaksi ke Manajer segera** — pasangan hash + blok itu
   bukti Gate-2 untuk E1 (record resolusi hidup di nama penerbit, ditulis
   kunci penerbit sebagai resolver of record — terdeklarasi di
   `docs/IMPLEMENTATION-NOTES.md`).

---

### Catatan kejujuran paket ini

- Blok penerbitan (issuedBlock) di nilai record = blok saat isi vonis
  difinalkan builder dari bacaan rantai langsung; hash transaksi + blok
  aslinya tercatat di log eksekusi runbook agar siapa pun dapat
  membandingkan keduanya.
- Tidak ada langkah di paket ini yang menyentuh mainnet, dana sungguhan,
  atau dompet selain dompet owner di Sepolia.
