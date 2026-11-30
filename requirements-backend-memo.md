# Backend Requirements

## Aplikasi Administrasi Memo RS Korpri Pura Raharja

**Dokumen:** `requirements-backend-memo.md`\
**Versi:** 1.0\
**Status:** Draft kebutuhan backend\
**Platform:** REST API

------------------------------------------------------------------------

## 1. Gambaran Umum

Aplikasi Administrasi Memo digunakan untuk mengelola proses pembuatan,
pemeriksaan, persetujuan, pengajuan kepada Direktur, disposisi, dan
pengarsipan memo internal di RS Korpri Pura Raharja.

Setiap Kepala Unit dapat membuat memo melalui formulir digital. Memo
yang diajukan masuk ke antrean Sekretariat dan Hukum (Sekhum). Sekhum
memeriksa kelengkapan dan kebenaran memo, dapat menyetujui atau
mengembalikannya untuk diperbaiki. Memo yang telah disetujui Sekhum
diteruskan kepada Direktur. Direktur dapat membaca memo dan memberikan
disposisi. Seluruh perubahan status dan tindakan pengguna harus tercatat
sehingga proses memo dapat ditelusuri.

Backend menjadi pusat pengelolaan autentikasi, otorisasi, data memo,
alur persetujuan, disposisi, pembuatan PDF, penyimpanan berkas, serta
riwayat aktivitas.

## 2. Tujuan Sistem

1.  Mendigitalisasi proses administrasi memo internal rumah sakit.
2.  Menyediakan formulir memo terstruktur dengan editor isi memo yang
    mendukung format dokumen.
3.  Memastikan memo diproses sesuai urutan antrean dan kewenangan
    masing-masing role.
4.  Memungkinkan Sekhum mengembalikan memo kepada pembuat untuk
    diperbaiki sebelum PDF final diterbitkan.
5.  Menyediakan proses persetujuan Sekhum dan disposisi Direktur.
6.  Menghasilkan dokumen memo dalam format PDF yang rapi dan konsisten.
7.  Menyimpan PDF dan lampiran menggunakan ImageKit.
8.  Menyediakan pencarian, pemantauan status, riwayat, dan arsip memo.
9.  Menyediakan audit trail untuk seluruh tindakan penting.

## 3. Teknologi Backend

  -----------------------------------------------------------------------
  Kebutuhan                           Teknologi
  ----------------------------------- -----------------------------------
  Runtime                             Node.js LTS

  Framework                           NestJS

  Bahasa                              TypeScript

  Database                            MongoDB Atlas

  ODM                                 Mongoose

  Autentikasi                         JWT access token dan refresh token

  Password hashing                    bcrypt

  Validasi request                    class-validator dan
                                      class-transformer

  Dokumentasi API                     Swagger / OpenAPI

  Upload dan penyimpanan file         ImageKit

  Pembuatan PDF                       HTML template + Puppeteer
                                      (Chromium)

  Rich text                           Penyimpanan dokumen terstruktur
                                      dari editor frontend, misalnya
                                      TipTap JSON

  Sanitasi konten                     DOMPurify pada lingkungan server
                                      atau sanitizer HTML setara

  Konfigurasi                         @nestjs/config dan environment
                                      variables

  Logging                             NestJS Logger atau logger
                                      terstruktur seperti Pino

  Testing                             Jest dan Supertest
  -----------------------------------------------------------------------

**Catatan implementasi:** - Gunakan versi package yang kompatibel dan
stabil saat proyek mulai dikembangkan. - PDF dibuat dari template
HTML/CSS yang dikendalikan backend, lalu dirender menggunakan Puppeteer
agar tata letak, tabel, daftar, header, footer, dan nomor halaman
konsisten. - Simpan konten memo dalam bentuk terstruktur (misalnya
TipTap JSON) sebagai sumber utama. HTML hasil render boleh disimpan
sebagai cache/versi render, tetapi jangan menjadikan HTML mentah dari
pengguna sebagai sumber yang dipercaya. - ImageKit digunakan untuk
menyimpan PDF memo final dan berkas lampiran. File sementara selama
proses pembuatan PDF harus dibersihkan setelah proses selesai.

## 4. Role dan Hak Akses

Backend wajib menerapkan Role-Based Access Control (RBAC). Setiap
endpoint harus memeriksa identitas pengguna, role, unit kerja, dan
kepemilikan/otorisasi terhadap memo.

### 4.1 Administrator

-   Membuat, mengubah, mengaktifkan, dan menonaktifkan akun pengguna.
-   Mengelola data unit kerja.
-   Menetapkan role dan unit kerja pengguna.
-   Mengelola konfigurasi format nomor memo dan identitas rumah sakit.
-   Melihat seluruh memo dan riwayat aktivitas sesuai kebijakan
    administrator.
-   Tidak otomatis berwenang menyetujui memo atau memberikan disposisi
    Direktur kecuali diberikan role tambahan secara eksplisit.

### 4.2 Kepala Unit

-   Membuat memo untuk unitnya.
-   Menyimpan memo sebagai draft.
-   Mengubah draft miliknya.
-   Mengirim memo ke Sekhum.
-   Melihat status dan riwayat memo yang dibuat oleh unitnya.
-   Mengubah memo yang dikembalikan Sekhum, kemudian mengajukannya
    kembali.
-   Mengunduh PDF memo yang sudah diterbitkan dan dapat diakses oleh
    unitnya.
-   Tidak dapat mengubah isi memo setelah memo masuk tahap
    pemeriksaan/approval, kecuali memo dikembalikan untuk revisi.

### 4.3 Sekretariat dan Hukum (Sekhum)

-   Melihat seluruh memo yang masuk ke antrean Sekhum.
-   Mengurutkan antrean berdasarkan waktu pengajuan (FIFO) dan melakukan
    filter/pencarian.
-   Membuka detail memo dan memeriksa data serta lampiran.
-   Mengembalikan memo kepada pembuat dengan catatan revisi wajib.
-   Menyetujui memo yang telah sesuai.
-   Menerbitkan/menetapkan nomor memo final sesuai aturan penomoran.
-   Menghasilkan atau menerbitkan PDF final.
-   Meneruskan memo yang disetujui kepada Direktur.
-   Melihat riwayat memo yang pernah diproses.
-   Tidak dapat mengubah isi memo atas nama pembuat tanpa mekanisme
    koreksi yang tercatat. Jika diperlukan koreksi administratif oleh
    Sekhum, sistem harus menyimpan nilai sebelum/sesudah dan alasan
    koreksi.

### 4.4 Direktur

-   Melihat daftar memo yang telah disetujui Sekhum dan diajukan kepada
    Direktur.
-   Membaca detail memo dan mengunduh PDF serta lampirannya.
-   Memberikan disposisi terhadap memo.
-   Mengubah atau menambahkan tindak lanjut disposisi sesuai kebijakan
    yang ditetapkan.
-   Melihat riwayat disposisi dan status tindak lanjut.
-   Tidak dapat mengubah isi memo yang diajukan. Koreksi isi harus
    melalui Sekhum/pembuat dengan alur revisi yang tercatat.

### 4.5 Role Tambahan (Opsional)

Jika nantinya diperlukan, sistem dapat mendukung role staf
pelaksana/tindak lanjut yang menerima disposisi. Role ini dapat
ditambahkan tanpa mengubah alur inti, dengan permission terpisah seperti
`disposition.read`, `disposition.update_progress`, dan
`memo.read_assigned`.

## 5. Alur Bisnis Memo

### 5.1 Pembuatan dan Pengajuan

1.  Kepala Unit login.
2.  Kepala Unit membuat memo baru.
3.  Kepala Unit mengisi metadata, isi memo, penandatangan (jika
    diperlukan), dan lampiran.
4.  Kepala Unit dapat menyimpan memo sebagai draft.
5.  Saat data lengkap, Kepala Unit mengajukan memo.
6.  Backend memvalidasi data dan mengubah status menjadi
    `SUBMITTED_TO_SEKHUM`.
7.  Sistem mencatat waktu pengajuan dan memasukkan memo ke antrean
    Sekhum.

### 5.2 Pemeriksaan oleh Sekhum

1.  Sekhum membuka antrean memo.
2.  Daftar default diurutkan dari pengajuan paling awal ke paling baru.
3.  Sekhum memeriksa data memo, format, isi, penandatangan, serta
    lampiran.
4.  Jika terdapat kesalahan, Sekhum mengembalikan memo dengan catatan
    yang wajib diisi.
5.  Status berubah menjadi `RETURNED_TO_CREATOR`.
6.  Kepala Unit menerima notifikasi dan dapat memperbaiki memo melalui
    formulir.
7.  Setelah diperbaiki, Kepala Unit mengajukan kembali memo. Sistem
    mencatat pengajuan ulang dan mengembalikannya ke antrean Sekhum
    dengan waktu pengajuan terbaru, tanpa menghapus riwayat pengajuan
    sebelumnya.
8.  Jika memo sesuai, Sekhum menyetujui memo.
9.  Sistem menetapkan nomor memo final sesuai konfigurasi penomoran
    (apabila belum ditetapkan), membuat PDF final, dan menyimpan PDF ke
    ImageKit.
10. Sekhum meneruskan memo kepada Direktur. Status berubah menjadi
    `SUBMITTED_TO_DIRECTOR`.

### 5.3 Pemeriksaan dan Disposisi Direktur

1.  Direktur melihat antrean memo yang telah disetujui Sekhum.
2.  Direktur membuka memo dan membaca dokumen PDF serta lampiran.
3.  Direktur membuat disposisi yang berisi instruksi, tujuan/penerima
    disposisi, prioritas, dan tenggat jika diperlukan.
4.  Status memo berubah menjadi `DISPOSITIONED` setelah disposisi
    disimpan.
5.  Sistem mencatat pemberi disposisi, waktu, instruksi, penerima, dan
    tenggat.
6.  Memo tetap dapat dilihat dalam daftar administrasi dan riwayat.
7.  Jika fitur tindak lanjut dilibatkan, penerima disposisi dapat
    memperbarui progres sampai selesai.

### 5.4 Catatan Status

Gunakan status terkontrol, bukan teks bebas:

-   `DRAFT`
-   `SUBMITTED_TO_SEKHUM`
-   `UNDER_SEKHUM_REVIEW`
-   `RETURNED_TO_CREATOR`
-   `APPROVED_BY_SEKHUM`
-   `SUBMITTED_TO_DIRECTOR`
-   `DISPOSITIONED`
-   `IN_FOLLOW_UP` (opsional jika tindak lanjut dilakukan oleh
    pelaksana)
-   `COMPLETED` (opsional)
-   `CANCELLED` (hanya oleh pihak berwenang dan wajib disertai alasan)

Perubahan status hanya boleh dilakukan melalui service/use case yang
memvalidasi status asal, role, dan tindakan. Frontend tidak boleh
mengirim status tujuan secara bebas.

## 6. Kebutuhan Data Memo

### 6.1 Identitas dan Metadata Memo

Setiap memo sekurang-kurangnya memiliki:

-   ID memo (ObjectId).
-   Nomor memo/surat.
-   Tujuan memo (`kepada`), dapat berupa nama/jabatan/unit atau daftar
    penerima sesuai kebutuhan.
-   Unit pengirim (`dari`).
-   Perihal.
-   Tanggal memo yang tercantum pada dokumen.
-   Tanggal dan waktu pembuatan di sistem (`createdAt`).
-   Tanggal dan waktu pengajuan (`submittedAt`).
-   Nama pembuat dan referensi akun pembuat.
-   Status memo.
-   Versi/revisi memo.
-   Catatan revisi Sekhum jika dikembalikan.
-   Tanggal persetujuan Sekhum dan identitas pemeriksa.
-   Tanggal pengajuan kepada Direktur.
-   Data penandatangan jika digunakan.
-   Referensi file PDF final dan lampiran.

**Nomor memo:** contoh format dari dokumen acuan adalah
`No. 062 / SIM-RSPR / XI / 2026`. Format harus dapat dikonfigurasi.
Komponen nomor dapat terdiri dari nomor urut, kode unit, bulan Romawi,
dan tahun. Sistem harus mencegah nomor ganda dengan unique index dan
mekanisme counter yang aman terhadap request bersamaan. Nomor final
idealnya ditetapkan Sekhum saat persetujuan, bukan ketika draft pertama
kali dibuat. Jika rumah sakit menghendaki nomor ditetapkan lebih awal,
kebijakan tersebut dapat diubah melalui konfigurasi.

### 6.2 Isi Memo (Rich Text)

Isi memo harus mendukung konten seperti dokumen pengolah kata, meliputi:

-   Paragraf dan pemisah paragraf.
-   Bold, italic, underline, dan format teks dasar.
-   Heading bila diperlukan.
-   Daftar bernomor dan bullet list.
-   Tabel dengan baris dan kolom.
-   Perataan teks.
-   Indentasi dan kutipan bila didukung editor frontend.
-   Tautan jika diizinkan.
-   Baris penutup dan ucapan terima kasih.

Backend menerima dokumen terstruktur dari editor (disarankan TipTap
JSON), memvalidasi node/atribut yang diizinkan, lalu merendernya menjadi
HTML aman untuk template PDF. Backend harus membatasi ukuran konten,
jumlah tabel/baris, dan jenis node yang diperbolehkan.

### 6.3 Penandatangan

Penandatangan bersifat opsional dan dapat terdiri dari:

-   Nama penandatangan.
-   Jabatan.
-   Unit/instansi (opsional).
-   Urutan penandatangan (jika lebih dari satu).
-   Keterangan tanda tangan (opsional).

Mencantumkan nama dan jabatan pada PDF bukan berarti sistem telah
melakukan tanda tangan elektronik tersertifikasi. Integrasi tanda tangan
elektronik tersertifikasi harus menjadi ruang lingkup terpisah apabila
dibutuhkan.

### 6.4 Lampiran

-   Mendukung satu atau beberapa lampiran.
-   Setiap lampiran memiliki nama asli, nama penyimpanan, MIME type,
    ukuran, URL/ID file ImageKit, waktu upload, dan pengguna pengunggah.
-   Batasi ekstensi dan MIME type berdasarkan konfigurasi.
-   Terapkan batas ukuran file.
-   Tolak file berbahaya atau tipe file yang tidak diizinkan.
-   Lampiran dapat dilihat/diunduh oleh pengguna yang memiliki hak akses
    ke memo.
-   Penghapusan lampiran setelah memo diajukan harus dibatasi. Perubahan
    lampiran saat revisi harus tercatat dalam versi memo.

### 6.5 Disposisi

Setiap disposisi setidaknya menyimpan:

-   ID disposisi.
-   ID memo.
-   Pemberi disposisi (Direktur).
-   Instruksi/catatan disposisi.
-   Tujuan disposisi (unit, jabatan, atau pengguna penerima).
-   Prioritas (misalnya normal, penting, segera).
-   Tanggal disposisi.
-   Tenggat waktu (opsional).
-   Status tindak lanjut.
-   Catatan progres/tindak lanjut (opsional).
-   Riwayat perubahan disposisi.

Satu memo dapat memiliki satu atau lebih disposisi apabila kebijakan
rumah sakit mengizinkan. Jika satu memo hanya boleh memiliki satu
disposisi, aturan tersebut harus ditegakkan dengan validasi dan unique
constraint yang sesuai.

## 7. Modul Backend

### 7.1 Authentication Module

Fitur: - Login menggunakan username/email dan password. - Logout dan
pencabutan refresh token. - Refresh access token. - Hash password
menggunakan bcrypt. - Perubahan password. - Reset password oleh
administrator atau mekanisme reset yang ditetapkan. - Pemeriksaan akun
aktif/nonaktif. - Pembatasan percobaan login dan throttling. -
Pencatatan waktu login terakhir.

Ketentuan: - Password tidak pernah dikembalikan melalui API. - Simpan
hash bcrypt, bukan password asli. - Gunakan salt rounds yang sesuai
dengan kapasitas server dan hasil pengujian keamanan. - Access token
berumur pendek; refresh token memiliki masa berlaku lebih panjang dan
dapat dicabut. - Simpan refresh token dalam bentuk hash atau gunakan
mekanisme sesi/token yang dapat dicabut. - JWT secret dan konfigurasi
token hanya berasal dari environment variables. - Cookie `HttpOnly`,
`Secure`, dan `SameSite` dapat digunakan jika arsitektur frontend
mendukung cookie-based authentication.

### 7.2 Users Module

Fitur: - CRUD akun pengguna oleh administrator. - Pengaturan role dan
unit. - Aktivasi/nonaktivasi akun. - Pencarian dan pagination
pengguna. - Detail profil pengguna. - Relasi pengguna dengan unit kerja.

### 7.3 Units Module

Fitur: - CRUD unit kerja. - Kode unit untuk kebutuhan penomoran memo. -
Nama unit dan status aktif. - Relasi Kepala Unit dengan unit kerja. -
Validasi agar Kepala Unit hanya dapat membuat memo atas unit yang
menjadi tanggung jawabnya.

### 7.4 Memos Module

Fitur: - Membuat draft memo. - Melihat daftar memo berdasarkan hak
akses. - Melihat detail memo. - Mengubah draft. - Mengajukan memo ke
Sekhum. - Memperbaiki memo yang dikembalikan. - Mengajukan ulang memo. -
Filter berdasarkan status, unit, pembuat, tanggal, dan perihal. -
Pencarian berdasarkan nomor memo dan kata kunci. - Pagination dan
sorting. - Menampilkan riwayat status dan versi memo.

### 7.5 Sekhum Administration Module

Fitur: - Antrean memo masuk. - Sorting FIFO berdasarkan `submittedAt`. -
Filter antrean. - Mengambil/menandai memo sedang diperiksa. -
Mengembalikan memo dengan catatan revisi. - Menyetujui memo. -
Menetapkan nomor memo final. - Membuat PDF final. - Meneruskan memo ke
Direktur. - Melihat arsip memo yang pernah diproses.

Jika memo sedang diperiksa oleh seorang petugas Sekhum, backend dapat
menyimpan `reviewedBy`, `reviewStartedAt`, dan status pemeriksaan untuk
mengurangi risiko dua petugas memproses memo yang sama secara bersamaan.
Kebijakan penugasan ini dapat dibuat opsional.

### 7.6 Disposition Module

Fitur: - Daftar memo yang menunggu disposisi. - Detail memo untuk
Direktur. - Membuat disposisi. - Mengubah disposisi sesuai kewenangan
dan aturan. - Melihat riwayat disposisi. - Mencatat progres dan
penyelesaian tindak lanjut jika modul pelaksana diaktifkan.

### 7.7 PDF Generation Module

Fitur: - Menghasilkan PDF dari data memo yang telah disetujui Sekhum. -
Menggunakan template resmi memo RS Korpri Pura Raharja. - Memuat nomor
memo, kepada, dari, perihal, tanggal, isi, tabel, daftar, penandatangan,
dan informasi lain yang diaktifkan. - Menangani pemisahan halaman,
header/footer, margin, nomor halaman, serta tabel yang berlanjut ke
halaman berikutnya. - Menghasilkan nama file yang konsisten, misalnya
`MEMO-062-SIM-RSPR-XI-2026.pdf`. - Mengunggah hasil PDF ke ImageKit. -
Menyimpan metadata file dan versi dokumen. - Menyediakan endpoint untuk
melihat/mengunduh PDF dengan otorisasi. - Membuat ulang PDF sebagai
versi baru jika terdapat koreksi yang sah setelah penerbitan; jangan
menimpa versi final lama tanpa riwayat.

PDF final harus dihasilkan dari snapshot data memo yang telah disetujui.
Dengan demikian, isi PDF tidak berubah hanya karena data profil pengguna
atau unit berubah di kemudian hari.

### 7.8 File Storage Module

Fitur: - Integrasi ImageKit melalui SDK/API resmi. - Upload PDF memo dan
lampiran. - Penyimpanan `fileId`, `url`, `filePath`, nama file, MIME
type, ukuran, dan kategori file. - Penghapusan file di ImageKit ketika
file memang boleh dihapus. - Validasi file sebelum upload. - Otorisasi
sebelum memberikan URL atau akses file.

Gunakan private file atau mekanisme akses terbatas/signed URL bila
dokumen mengandung informasi internal. Jangan mengandalkan URL publik
yang sulit ditebak sebagai satu-satunya mekanisme keamanan. API
key/private key ImageKit hanya berada di backend.

### 7.9 Notifications Module

Notifikasi minimal: - Memo berhasil diajukan ke Sekhum. - Memo
dikembalikan beserta catatan revisi. - Memo disetujui Sekhum. - Memo
diteruskan kepada Direktur. - Disposisi baru diberikan. - Tindak lanjut
mendekati/melewati tenggat (jika fitur tindak lanjut diaktifkan).

Notifikasi dapat disediakan sebagai notifikasi in-app. Email/WhatsApp
dapat ditambahkan sebagai integrasi terpisah dan tidak menjadi prasyarat
alur inti.

### 7.10 Audit Log Module

Catat tindakan penting: - Login berhasil/gagal dan logout. - Pembuatan
dan perubahan data memo. - Pengajuan dan pengajuan ulang. - Pengembalian
dan alasan pengembalian. - Persetujuan Sekhum. - Penetapan nomor memo. -
Pembuatan/penerbitan PDF. - Pengajuan ke Direktur. - Pembuatan/perubahan
disposisi. - Perubahan role, unit, dan status akun.

Setiap log menyimpan aktor, aksi, entitas, ID entitas, timestamp, dan
metadata perubahan yang relevan. Jangan mencatat password, token, API
key, atau data rahasia ke log.

## 8. Rancangan Struktur Database MongoDB

Gunakan koleksi berikut. Nama field dapat disesuaikan saat implementasi,
tetapi relasi dan tujuan datanya harus dipertahankan.

### 8.1 `users`

``` ts
{
  _id: ObjectId,
  fullName: string,
  username: string,
  email?: string,
  passwordHash: string,
  role: "ADMIN" | "HEAD_OF_UNIT" | "SEKHUM" | "DIRECTOR" | "FOLLOW_UP",
  unitId?: ObjectId,
  isActive: boolean,
  lastLoginAt?: Date,
  createdAt: Date,
  updatedAt: Date
}
```

Index: - Unique `username`. - Unique `email` jika email digunakan dan
nilainya tersedia. - Index `role`, `unitId`, dan `isActive`.

### 8.2 `units`

``` ts
{
  _id: ObjectId,
  name: string,
  code: string,
  description?: string,
  headUserId?: ObjectId,
  isActive: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

Index: - Unique `code`. - Index `name` dan `isActive`.

### 8.3 `memos`

``` ts
{
  _id: ObjectId,
  memoNumber?: string,
  numbering: {
    sequence?: number,
    unitCode?: string,
    monthRoman?: string,
    year?: number,
    formatVersion?: string
  },
  to: {
    displayText: string,
    recipients?: Array<{
      name?: string,
      position?: string,
      unitName?: string
    }>
  },
  fromUnitId: ObjectId,
  fromUnitNameSnapshot: string,
  subject: string,
  memoDate: Date,
  bodyDocument: object,
  bodyHtmlSnapshot?: string,
  signatories: Array<{
    name: string,
    position: string,
    organization?: string,
    order: number
  }>,
  attachmentIds: ObjectId[],
  creatorId: ObjectId,
  creatorNameSnapshot: string,
  status: string,
  currentVersion: number,
  submittedAt?: Date,
  sekhumReview: {
    reviewerId?: ObjectId,
    reviewStartedAt?: Date,
    reviewedAt?: Date,
    returnNote?: string,
    approvedAt?: Date
  },
  directorSubmittedAt?: Date,
  finalPdfFileId?: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

Index yang disarankan: - Unique sparse index `memoNumber`. - Compound
index `{ status: 1, submittedAt: 1 }` untuk antrean Sekhum. - Index
`{ creatorId: 1, createdAt: -1 }`. - Index
`{ fromUnitId: 1, createdAt: -1 }`. - Index `{ memoDate: -1 }`. - Text
index atau strategi pencarian yang sesuai untuk `subject` dan
`memoNumber`.

### 8.4 `memo_versions`

``` ts
{
  _id: ObjectId,
  memoId: ObjectId,
  version: number,
  snapshot: object,
  changedBy: ObjectId,
  changeType: "CREATED" | "UPDATED" | "RETURNED_REVISION" | "RESUBMITTED" | "ADMIN_CORRECTION",
  changeNote?: string,
  createdAt: Date
}
```

Simpan snapshot setiap kali memo diajukan, dikembalikan/diperbaiki,
diajukan ulang, atau dikoreksi secara administratif. Atur retensi sesuai
kebijakan rumah sakit.

### 8.5 `memo_attachments`

``` ts
{
  _id: ObjectId,
  memoId: ObjectId,
  originalName: string,
  fileName: string,
  mimeType: string,
  size: number,
  imagekitFileId: string,
  imagekitUrl: string,
  imagekitPath: string,
  uploadedBy: ObjectId,
  createdAt: Date,
  deletedAt?: Date
}
```

### 8.6 `memo_files`

``` ts
{
  _id: ObjectId,
  memoId: ObjectId,
  fileType: "FINAL_PDF" | "REVISED_PDF",
  version: number,
  fileName: string,
  mimeType: "application/pdf",
  size: number,
  imagekitFileId: string,
  imagekitUrl: string,
  imagekitPath: string,
  generatedBy: ObjectId,
  generatedAt: Date,
  isCurrent: boolean
}
```

### 8.7 `dispositions`

``` ts
{
  _id: ObjectId,
  memoId: ObjectId,
  directorId: ObjectId,
  instruction: string,
  recipients: Array<{
    userId?: ObjectId,
    unitId?: ObjectId,
    displayName: string
  }>,
  priority: "NORMAL" | "IMPORTANT" | "URGENT",
  dueDate?: Date,
  status: "ASSIGNED" | "IN_PROGRESS" | "COMPLETED",
  createdAt: Date,
  updatedAt: Date
}
```

### 8.8 `disposition_updates`

``` ts
{
  _id: ObjectId,
  dispositionId: ObjectId,
  updatedBy: ObjectId,
  note: string,
  progressStatus: "IN_PROGRESS" | "COMPLETED",
  attachmentIds?: ObjectId[],
  createdAt: Date
}
```

### 8.9 `memo_status_histories`

``` ts
{
  _id: ObjectId,
  memoId: ObjectId,
  fromStatus?: string,
  toStatus: string,
  actorId: ObjectId,
  note?: string,
  createdAt: Date
}
```

### 8.10 `audit_logs`

``` ts
{
  _id: ObjectId,
  actorId?: ObjectId,
  action: string,
  entityType: string,
  entityId?: ObjectId,
  metadata?: object,
  ipAddress?: string,
  userAgent?: string,
  createdAt: Date
}
```

### 8.11 `number_counters`

``` ts
{
  _id: string, // contoh: "SIM-RSPR-2026"
  year: number,
  unitCode: string,
  lastSequence: number,
  updatedAt: Date
}
```

Gunakan operasi atomik (`findOneAndUpdate` dengan `$inc`) atau transaksi
MongoDB untuk mencegah nomor ganda. Pastikan konfigurasi format nomor
dan aturan reset tahunan disepakati sebelum implementasi.

### 8.12 `refresh_tokens` (jika refresh token disimpan di database)

``` ts
{
  _id: ObjectId,
  userId: ObjectId,
  tokenHash: string,
  expiresAt: Date,
  revokedAt?: Date,
  createdAt: Date
}
```

Gunakan TTL index pada `expiresAt` bila sesuai kebutuhan retensi.

## 9. Rancangan REST API

Semua endpoint menggunakan prefix `/api/v1`. Endpoint yang memerlukan
autentikasi harus menerima access token melalui mekanisme yang dipilih
(Bearer token atau cookie aman). Format respons harus konsisten.

### 9.1 Authentication

  Method   Endpoint                  Akses           Fungsi
  -------- ------------------------- --------------- -----------------------------
  POST     `/auth/login`             Public          Login
  POST     `/auth/refresh`           Refresh token   Memperbarui access token
  POST     `/auth/logout`            Authenticated   Logout/revoke refresh token
  GET      `/auth/me`                Authenticated   Profil pengguna aktif
  PATCH    `/auth/change-password`   Authenticated   Mengubah password

### 9.2 Users dan Units

  ------------------------------------------------------------------------------------
  Method            Endpoint              Akses             Fungsi
  ----------------- --------------------- ----------------- --------------------------
  POST              `/users`              Admin             Membuat akun

  GET               `/users`              Admin             Daftar akun

  GET               `/users/:id`          Admin / sesuai    Detail akun
                                          izin              

  PATCH             `/users/:id`          Admin             Mengubah akun

  PATCH             `/users/:id/status`   Admin             Mengaktifkan/nonaktifkan
                                                            akun

  GET               `/units`              Authenticated     Daftar unit yang dapat
                                                            dilihat

  POST              `/units`              Admin             Membuat unit

  PATCH             `/units/:id`          Admin             Mengubah unit

  DELETE            `/units/:id`          Admin             Menonaktifkan/menghapus
                                                            secara aman sesuai relasi
  ------------------------------------------------------------------------------------

### 9.3 Memos

  --------------------------------------------------------------------------------
  Method            Endpoint                   Akses             Fungsi
  ----------------- -------------------------- ----------------- -----------------
  POST              `/memos`                   Kepala Unit       Membuat draft

  GET               `/memos`                   Sesuai role       Daftar memo
                                                                 dengan filter dan
                                                                 pagination

  GET               `/memos/:id`               Sesuai hak akses  Detail memo

  PATCH             `/memos/:id`               Pembuat, jika     Mengubah
                                               status            draft/revisi
                                               mengizinkan       

  POST              `/memos/:id/submit`        Pembuat           Mengajukan ke
                                                                 Sekhum

  POST              `/memos/:id/resubmit`      Pembuat           Mengajukan ulang
                                                                 setelah revisi

  GET               `/memos/:id/history`       Sesuai hak akses  Riwayat status
                                                                 dan versi

  GET               `/memos/:id/pdf`           Sesuai hak akses  Mengakses PDF
                                                                 final

  GET               `/memos/:id/attachments`   Sesuai hak akses  Daftar lampiran
  --------------------------------------------------------------------------------

### 9.4 Sekhum

  ------------------------------------------------------------------------------------------------
  Method            Endpoint                                   Akses             Fungsi
  ----------------- ------------------------------------------ ----------------- -----------------
  GET               `/sek hum/queue`                           Sekhum            Antrean memo
                                                                                 masuk, FIFO

  POST              `/sek hum/memos/:id/start-review`          Sekhum            Memulai
                                                                                 pemeriksaan

  POST              `/sek hum/memos/:id/return`                Sekhum            Mengembalikan
                                                                                 dengan catatan

  POST              `/sek hum/memos/:id/approve`               Sekhum            Menyetujui dan
                                                                                 menetapkan nomor

  POST              `/sek hum/memos/:id/forward-to-director`   Sekhum            Meneruskan kepada
                                                                                 Direktur

  GET               `/sek hum/archive`                         Sekhum            Arsip memo yang
                                                                                 diproses
  ------------------------------------------------------------------------------------------------

Catatan: spasi pada contoh path di atas hanya pemisah visual.
Implementasi endpoint yang direkomendasikan adalah `/sekhum/queue`,
`/sekhum/memos/:id/...`, dan `/sekhum/archive`.

### 9.5 Direktur dan Disposisi

  -----------------------------------------------------------------------------------
  Method            Endpoint                      Akses             Fungsi
  ----------------- ----------------------------- ----------------- -----------------
  GET               `/director/inbox`             Direktur          Daftar memo yang
                                                                    menunggu tindakan

  GET               `/director/memos/:id`         Direktur          Detail memo

  POST              `/memos/:id/dispositions`     Direktur          Membuat disposisi

  GET               `/memos/:id/dispositions`     Sesuai hak akses  Melihat disposisi

  PATCH             `/dispositions/:id`           Direktur / sesuai Memperbarui
                                                  izin              disposisi

  POST              `/dispositions/:id/updates`   Penerima          Menambahkan
                                                  disposisi         progres

  GET               `/dispositions/:id/history`   Sesuai hak akses  Riwayat tindak
                                                                    lanjut
  -----------------------------------------------------------------------------------

### 9.6 File

  --------------------------------------------------------------------------------
  Method            Endpoint                   Akses             Fungsi
  ----------------- -------------------------- ----------------- -----------------
  POST              `/files/attachments`       Kepala Unit saat  Upload lampiran
                                               draft/revisi      

  DELETE            `/files/attachments/:id`   Pembuat saat      Menghapus
                                               status            lampiran
                                               mengizinkan       

  GET               `/files/:id/access`        Sesuai hak akses  Mendapatkan akses
                                                                 file terotorisasi
  --------------------------------------------------------------------------------

### 9.7 Notifications

  ---------------------------------------------------------------------------------
  Method            Endpoint                    Akses             Fungsi
  ----------------- --------------------------- ----------------- -----------------
  GET               `/notifications`            Authenticated     Daftar notifikasi

  PATCH             `/notifications/:id/read`   Pemilik           Menandai dibaca
                                                notifikasi        

  PATCH             `/notifications/read-all`   Authenticated     Menandai
                                                                  seluruhnya dibaca
  ---------------------------------------------------------------------------------

**Ketentuan API:** - Gunakan DTO untuk setiap request dan response. -
Terapkan validasi input dan whitelist field. - Jangan menerima
`creatorId`, `reviewerId`, `directorId`, atau status final dari request
umum jika nilainya harus ditentukan dari pengguna yang sedang login atau
workflow backend. - Gunakan pagination (`page`, `limit`), sorting, dan
filter yang tervalidasi. - Gunakan HTTP status code yang tepat, misalnya
400, 401, 403, 404, 409, dan 422. - Hindari mengembalikan
`passwordHash`, refresh token, private key, atau metadata internal yang
tidak diperlukan.

## 10. Ketentuan Pembuatan PDF

1.  Backend mengambil snapshot data memo yang telah disetujui.
2.  Backend memetakan data ke template HTML memo resmi.
3.  Isi rich text disanitasi dan dirender ke HTML yang diizinkan.
4.  CSS PDF mengatur ukuran kertas A4, margin, font, jarak paragraf,
    tabel, daftar, dan blok tanda tangan.
5.  Puppeteer menghasilkan PDF.
6.  Backend memvalidasi file hasil (ukuran, MIME type, keberhasilan
    render).
7.  PDF diunggah ke ImageKit.
8.  Metadata file disimpan ke MongoDB dan ditautkan ke memo.
9.  Sistem menyimpan versi PDF dan snapshot yang menjadi sumbernya.
10. API hanya memberikan akses PDF kepada pengguna yang berwenang.

Template PDF setidaknya menampilkan: - Kop/judul memo internal. - Nomor
memo. - Kepada. - Dari. - Perihal. - Tanggal memo. - Isi memo termasuk
tabel dan penomoran. - Lampiran (dapat berupa daftar nama lampiran atau
file terpisah sesuai kebijakan). - Nama dan jabatan penandatangan jika
diisi. - Tanggal pembuatan/penerbitan bila diperlukan. - Nomor halaman
jika dokumen lebih dari satu halaman.

PDF final merupakan dokumen keluaran yang dikirimkan kepada
Sekhum/Direktur sesuai alur. Lampiran sebaiknya tetap disimpan sebagai
file terpisah dan ditampilkan sebagai daftar lampiran di PDF, kecuali
rumah sakit menghendaki penggabungan lampiran ke satu PDF.

## 11. Keamanan

-   Password di-hash menggunakan bcrypt.
-   Terapkan JWT, refresh token rotation, dan pencabutan token.
-   Terapkan RBAC dan pemeriksaan kepemilikan memo pada setiap endpoint.
-   Validasi semua DTO dan batasi field yang dapat diubah.
-   Sanitasi HTML untuk mencegah XSS pada konten rich text.
-   Batasi ukuran request dan file upload.
-   Validasi MIME type dan ekstensi file; jangan hanya mempercayai nama
    file.
-   Terapkan rate limiting pada login dan endpoint sensitif.
-   Gunakan HTTPS pada deployment.
-   Simpan secret di environment variables/secret manager, bukan
    repository.
-   Terapkan CORS hanya untuk origin frontend yang diizinkan.
-   Jangan mengekspos kredensial ImageKit atau detail internal storage.
-   Catat tindakan penting tanpa memasukkan secret ke audit log.
-   Gunakan prinsip least privilege untuk akun database dan layanan.
-   Terapkan backup MongoDB Atlas dan kebijakan retensi dokumen.
-   Pertimbangkan pemindaian malware untuk file yang diunggah sebelum
    file dapat diakses pengguna lain.

## 12. Validasi dan Aturan Bisnis

-   Kepala Unit hanya dapat membuat memo untuk unit yang menjadi
    tanggung jawabnya.
-   Draft hanya dapat diedit oleh pembuat atau admin yang memiliki izin
    khusus.
-   Memo yang telah diajukan tidak dapat diedit pembuat sampai
    dikembalikan.
-   Pengembalian Sekhum wajib menyertakan catatan revisi.
-   Pengajuan ulang harus menghasilkan riwayat versi baru.
-   Hanya Sekhum yang dapat menyetujui memo dalam alur normal.
-   Hanya memo yang disetujui Sekhum yang dapat diteruskan ke Direktur.
-   Hanya Direktur yang dapat membuat disposisi dalam alur normal.
-   Nomor memo final tidak boleh duplikat.
-   Pembuatan PDF final harus idempotent atau dilindungi agar request
    berulang tidak membuat banyak versi tanpa alasan.
-   Perubahan status harus atomik dan memeriksa status sebelumnya.
-   Setiap perubahan status wajib menghasilkan status history dan audit
    log.
-   Semua tanggal disimpan dalam UTC di database dan ditampilkan
    menggunakan zona waktu `Asia/Jakarta`.
-   Perbedaan `memoDate`, `createdAt`, `submittedAt`, `approvedAt`, dan
    `generatedAt` harus dipertahankan karena memiliki arti yang berbeda.

## 13. Struktur Folder NestJS yang Disarankan

``` text
src/
├── main.ts
├── app.module.ts
├── common/
│   ├── decorators/
│   ├── guards/
│   ├── filters/
│   ├── interceptors/
│   ├── pipes/
│   ├── enums/
│   └── utils/
├── config/
├── database/
│   ├── database.module.ts
│   └── schemas/
├── auth/
├── users/
├── units/
├── memos/
├── memo-versions/
├── sekhum/
├── director/
├── dispositions/
├── files/
├── pdf/
├── notifications/
└── audit-logs/
```

Setiap module sebaiknya memisahkan: - `controllers`: menerima request
dan mengembalikan response. - `services`: menjalankan aturan bisnis. -
`dto`: validasi request. - `schemas`: definisi Mongoose. -
`guards`/`decorators`: kontrol akses bila spesifik modul. -
`interfaces`/`types`: tipe data internal.

Hindari menempatkan seluruh alur bisnis di controller. Proses
persetujuan, pengembalian, penerbitan PDF, dan disposisi harus berada
pada service/use case yang dapat diuji.

## 14. Environment Variables

Contoh nama variabel konfigurasi:

``` env
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1
FRONTEND_URL=http://localhost:5173

MONGODB_URI=

JWT_ACCESS_SECRET=
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=
JWT_REFRESH_EXPIRES_IN=7d

BCRYPT_SALT_ROUNDS=12

IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

PDF_TEMP_DIR=
PDF_DEFAULT_FORMAT=A4
APP_TIMEZONE=Asia/Jakarta
```

Jangan mengisi nilai secret pada file contoh yang disimpan di
repository. Sediakan `.env.example` dengan nilai kosong atau
placeholder. Validasi seluruh environment variables saat aplikasi
dijalankan agar konfigurasi yang wajib tidak terlewat.

## 15. Non-Functional Requirements

### Kinerja

-   Endpoint daftar memo harus menggunakan pagination dan index MongoDB
    yang sesuai.
-   Pembuatan PDF dijalankan dengan batas waktu dan penanganan error.
-   Untuk volume besar, proses PDF dapat dipindahkan ke background
    job/queue.
-   Upload file harus memiliki batas ukuran dan timeout.

### Keandalan

-   Perubahan status dan pembuatan nomor memo harus aman terhadap
    request bersamaan.
-   Jika upload PDF ke ImageKit gagal, memo tidak boleh dianggap
    berhasil diterbitkan sebagai PDF final.
-   Terapkan retry terbatas untuk kegagalan layanan eksternal.
-   Hindari menyimpan metadata file seolah-olah upload berhasil jika
    ImageKit gagal.

### Pemeliharaan

-   Dokumentasi Swagger tersedia pada lingkungan pengembangan/staging.
-   Gunakan konfigurasi terpusat dan validasi environment.
-   Terapkan linting, formatting, dan type checking.
-   Gunakan migration/skrip perubahan index dan seed data yang
    terkontrol.
-   Pisahkan konfigurasi development, staging, dan production.

### Auditabilitas

-   Riwayat status dan versi memo tidak boleh dihapus melalui endpoint
    umum.
-   Setiap tindakan persetujuan dan disposisi harus memiliki aktor serta
    timestamp.
-   Dokumen final harus dapat ditelusuri ke versi data yang digunakan
    untuk membuatnya.

## 16. Testing dan Kriteria Penerimaan

### Authentication dan akses

-   Pengguna dapat login dengan kredensial valid.
-   Password disimpan dalam bentuk hash bcrypt.
-   Pengguna nonaktif tidak dapat login.
-   Endpoint terlindungi menolak request tanpa token atau dengan role
    yang tidak sesuai.
-   Pengguna tidak dapat membaca memo di luar kewenangannya.

### Pembuatan memo

-   Kepala Unit dapat membuat, menyimpan, dan mengedit draft.
-   Isi memo dapat memuat paragraf, daftar, dan tabel.
-   Metadata memo dan penandatangan opsional tersimpan dengan benar.
-   Lampiran dapat diunggah dan ditautkan ke memo.

### Workflow Sekhum

-   Pengajuan Kepala Unit muncul pada antrean Sekhum.
-   Antrean default terurut berdasarkan waktu pengajuan terlama.
-   Sekhum dapat mengembalikan memo dengan catatan.
-   Pembuat dapat mengedit memo yang dikembalikan dan mengajukan ulang.
-   Riwayat versi dan pengajuan sebelumnya tetap tersedia.
-   Sekhum dapat menyetujui memo dan sistem menetapkan nomor final tanpa
    duplikasi.
-   PDF final berhasil dibuat dan tersimpan di ImageKit.
-   Memo yang disetujui dapat diteruskan ke Direktur.

### Workflow Direktur

-   Direktur hanya melihat memo yang telah diteruskan oleh Sekhum.
-   Direktur dapat membuat disposisi dengan instruksi dan penerima.
-   Disposisi tersimpan beserta aktor dan timestamp.
-   Jika tindak lanjut diaktifkan, penerima dapat mengirim progres dan
    menyelesaikan tugas.

### PDF dan file

-   PDF mengikuti template memo resmi dan menggunakan ukuran A4.
-   Tabel dan daftar tidak rusak saat berpindah halaman.
-   PDF dapat diakses oleh pengguna berwenang.
-   Pengguna tanpa izin tidak dapat mengakses file hanya dengan menebak
    ID.
-   Metadata PDF dan lampiran tersimpan konsisten dengan file di
    ImageKit.

### Audit

-   Setiap perubahan status memiliki riwayat.
-   Setiap tindakan penting memiliki audit log.
-   Riwayat menampilkan siapa melakukan apa dan kapan.

## 17. Hal yang Perlu Diputuskan Sebelum Implementasi

Beberapa kebijakan operasional belum dapat dipastikan hanya dari contoh
memo, sehingga perlu dikonfirmasi oleh pihak rumah sakit:

1.  **Penomoran memo:** apakah nomor final diberikan saat memo dibuat,
    saat masuk Sekhum, atau setelah disetujui Sekhum? Apakah nomor
    berurutan global atau per unit?
2.  **Format nomor:** apakah format seperti
    `No. 062 / SIM-RSPR / XI / 2026` berlaku untuk semua unit, atau kode
    unit berubah sesuai pengirim?
3.  **Tujuan memo:** apakah penerima hanya satu pihak atau dapat lebih
    dari satu?
4.  **Penandatangan:** apakah nama dan jabatan hanya dicetak, atau
    diperlukan tanda tangan elektronik tersertifikasi?
5.  **Lampiran:** apakah lampiran cukup menjadi file terpisah dengan
    daftar lampiran pada PDF, atau harus digabungkan ke satu PDF?
6.  **Koreksi Sekhum:** apakah Sekhum hanya boleh mengembalikan memo,
    atau juga boleh melakukan koreksi administratif tertentu?
7.  **Disposisi:** apakah disposisi hanya berupa instruksi Direktur,
    atau perlu penugasan ke unit/staf dan pelacakan progres sampai
    selesai?
8.  **Notifikasi:** apakah notifikasi cukup di aplikasi, atau perlu
    email/WhatsApp?
9.  **Arsip:** apakah memo final dapat dibatalkan, direvisi, atau hanya
    dibuatkan memo koreksi/addendum?
10. **Retensi:** berapa lama PDF, lampiran, versi memo, dan audit log
    harus disimpan?

Keputusan tersebut sebaiknya ditetapkan sebelum finalisasi schema dan
workflow agar tidak terjadi perubahan besar saat implementasi.

------------------------------------------------------------------------

## 18. Prioritas Pengembangan

### Tahap 1 - Fondasi

-   Setup NestJS, TypeScript, MongoDB Atlas, konfigurasi, Swagger.
-   Authentication, users, roles, units.
-   Guard dan permission.

### Tahap 2 - Memo dan Sekhum

-   Form memo dan rich text payload.
-   Draft, submit, antrean FIFO.
-   Review, return, revisi, resubmit, approve.
-   Penomoran memo.

### Tahap 3 - PDF dan penyimpanan

-   Template PDF.
-   Render menggunakan Puppeteer.
-   Upload PDF/lampiran ke ImageKit.
-   Riwayat versi dokumen.

### Tahap 4 - Direktur dan disposisi

-   Inbox Direktur.
-   Disposisi dan penerima.
-   Riwayat dan tindak lanjut.

### Tahap 5 - Penyempurnaan

-   Notifikasi.
-   Audit log lengkap.
-   Pengujian keamanan, performa, backup, dan deployment.

**Hasil akhir yang diharapkan:** backend REST API yang aman dan
terdokumentasi, mendukung proses memo dari Kepala Unit hingga Sekhum dan
Direktur, menghasilkan PDF resmi, menyimpan file di ImageKit, serta
menyediakan riwayat dan audit yang dapat ditelusuri.
