# Backend Memo RS Korpri Pura Raharja

REST API NestJS + TypeScript + MongoDB/Mongoose untuk alur memo internal.

## Menjalankan

1. Gunakan Node.js LTS dan MongoDB Atlas atau MongoDB lokal.
2. Salin `.env.example` menjadi `.env`, isi `MONGODB_URI`, JWT secrets (minimal 32 karakter), dan kredensial ImageKit.
3. `npm install`
4. `npm run start:dev`
5. Swagger tersedia di `http://localhost:3000/docs`.

### Membuat akun admin pertama

Jalankan `npm run seed:admin` dari terminal interaktif di folder `backend`. Seeder membuat akun ADMIN dengan nama `Admin Memo`, username `admin`, dan email `admin.memo@example.com`; seeder hanya meminta password minimal 8 karakter dan konfirmasinya secara tersembunyi (karakter password ditampilkan sebagai `*`). Password disimpan sebagai hash bcrypt dan tidak dicetak setelah proses. Jika username/email sudah digunakan, seeder berhenti tanpa mengubah akun yang ada.

## API

Prefix default `api/v1`. Auth memakai bearer access token; refresh token diputar dan hash-nya disimpan pada akun.

- `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/change-password`
- `POST/GET /users`, `GET/PATCH /users/:id`, `PATCH /users/:id/status` (admin only; no public registration endpoint)
- `GET/POST/PATCH/DELETE /units` (ubah selain GET hanya admin)
- `POST/GET /memos`, `GET/PATCH /memos/:id`, `POST /memos/:id/submit`, `POST /memos/:id/resubmit`, `GET /memos/:id/history`, `GET /memos/:id/pdf`, `GET /memos/:id/attachments`
- `GET /sekhum/queue`, `GET /sekhum/archive`, `POST /sekhum/memos/:id/start-review|return|approve|forward-to-director`
- `GET /director/inbox`, `/memos/:id/dispositions`, `/dispositions/:id` dan `/dispositions/:id/updates|history`
- `POST /files/attachments?memoId=...` (multipart `file`), `DELETE /files/attachments/:id`, `GET /files/:id/access`
- `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`

Isi memo dikirim sebagai TipTap JSON dengan node yang diizinkan: paragraph, heading, text marks, lists, blockquote, hardBreak, dan tabel. HTML PDF dirender server-side dan disanitasi. Nomor global ditetapkan ketika Sekhum menyetujui memo, dengan contoh format `No. 062 / SIM-RSPR / XI / 2026`; `MEMO_NUMBER_PREFIX` mengubah kode tengah. PDF mengikuti susunan dokumen contoh pada `contoh memo.jpeg`.

Lampiran saat ini mengizinkan PDF/JPEG/PNG hingga `MAX_UPLOAD_BYTES`. Disposisi mendukung banyak penerima dan notifikasi in-app. Dokumen final serta lampiran harus menggunakan konfigurasi ImageKit; pengembangan belum dapat menerbitkan PDF jika kredensial layanan belum disediakan.

## Struktur

Modul terpisah di `src/modules` untuk auth, users, units, memos, Sekhum, Direktur, disposisi, files, PDF, notifikasi, dan audit. Skema koleksi berada di `src/database/schemas.ts`.

Set `.env` hanya secara lokal. Jangan commit secrets. Untuk deployment, batasi `FRONTEND_URL`, gunakan HTTPS, koneksi MongoDB dengan hak minimum, dan konfigurasi bucket/akses ImageKit sesuai kebijakan privasi rumah sakit.
