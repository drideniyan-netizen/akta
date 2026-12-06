# Paket Tanda Tangan Owner — AKTA solo, Sepolia (SATU paket, bukan tetesan)

> **PEMBARUAN F1 (6 Des 2026 ~15:30 WIB) — Fase A DIGANTI.** Registrar .eth
> Sepolia kanonik tidak menyelesaikan pendaftaran hari ini (commit owner
> benar; `register` revert tanpa data di semua simulasi termasuk varian
> resolver=0; nol event NameRegistered dalam 9.000 blok). Fase A sekarang
> mengikuti **docs/F1-SELF-REGISTRY-PACKAGE.md** (deploy registry ENS
> kanonik + resolver oleh owner, 5 transaksi). Fase B dan D TIDAK berubah.
> Fase C dan E mempertahankan kunci/nilai persis yang sama — hanya kontrak
> penerima `setText`-nya yang berubah (resolver F1, bukan Public Resolver
> kanonik). Total transaksi menjadi 15.

**Untuk:** owner (dompet `0x1E8aDA71aA56A5dc5EcEA045d51A8dd53D722c43`).
**Sudah selesai:** faucet — 0,05 ETH Sepolia terverifikasi on-chain oleh
Manajer dan oleh pembaca rantai repo ini (blok Sepolia 12.277.154 saat
paket ditulis). Saldo itu jauh lebih dari cukup untuk semua langkah di
bawah; semuanya testnet, tanpa uang sungguhan.
**Total transaksi tanda tangan owner: 14** (dulu 8 via aplikasi ENS — aplikasi
itu hanya melayani mainnet, jadi jalurnya diganti Etherscan; lihat
docs/ENS-REGISTRATION-ETHERSCAN.md untuk lembar langkah teruji dengan nilai
persis).
**Perkiraan waktu duduk owner: ±45–60 menit** untuk Fase A–D (tiap record
kini satu transaksi); Fase E satu transaksi lagi ±24 jam sesudahnya.
**Aturan main:** pastikan MetaMask selalu di jaringan **Sepolia**;
setiap nilai ditempel persis (copy-paste, jangan ketik ulang hash).

---

## FASE A — Nama ENS via Etherscan (4 transaksi — JANGAN buka app.ens.domains)

Aplikasi ENS hanya melayani mainnet ($8,01/tahun uang asli) — jangan dipakai.
Ikuti **docs/ENS-REGISTRATION-ETHERSCAN.md** (langkah 1–4; semua nilai sudah
dihitung dan terverifikasi dari rantai Sepolia, tinggal copy-paste):

1. Halaman *write-contract* controller Sepolia → fungsi **commit** → tempel
   commitment → konfirmasi.
   - Transaksi 1: *commit*.
2. Tunggu ≥60 detik → fungsi **register** → isi tuple persis seperti lembar
   (termasuk secret + value 0.00312500000000349 ETH) → konfirmasi.
   - Transaksi 2: *register* — `navipal.eth` kini milik dompet owner.
3. Halaman *write-contract* registry Sepolia → fungsi **setSubnodeOwner**
   → isi node/label/owner dari lembar → konfirmasi.
   - Transaksi 3: subdomain `akta.navipal.eth` dibuat.
4. Halaman yang sama → fungsi **setResolver** → isi node + resolver dari
   lembar → konfirmasi.
   - Transaksi 4: resolver `akta.navipal.eth` = Public Resolver.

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

1. Buka halaman *write-contract* Public Resolver Sepolia (tautan di lembar
   langkah) → fungsi **setText** → node = namehash `akta.navipal.eth`
   (ada di lembar) → key + value dari daftar builder.
2. Ulangi untuk ke-7 record — **satu record = satu transaksi**.
   - Transaksi 6–12: penerbitan komitmen + vonis (6 record komitmen +
     1 record vonis).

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

1. Halaman *write-contract* Public Resolver Sepolia → fungsi **setText**
   → node dari lembar → key `akta.x.<id>` → value dari builder →
   konfirmasi.
   - Transaksi 14: penerbitan resolusi (E1).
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
- Jalur aplikasi ENS dipensiunkan 6 Des pagi: halaman app.ens.domains hanya
  melayani mainnet (harga $8,01/tahun uang asli) — owner berhenti di sana
  tanpa menandatangani apa pun. Jalur Etherscan di atas terverifikasi
  langsung dari rantai Sepolia (controller aktif, nama tersedia, harga
  0.00312500000000349 ETH, komitmen dihitung dari kontrak itu sendiri).
