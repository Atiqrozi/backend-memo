require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const readline = require('node:readline');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, unique: true, sparse: true, lowercase: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['ADMIN', 'HEAD_OF_UNIT', 'SEKHUM', 'DIRECTOR', 'FOLLOW_UP'], required: true },
  unitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Unit' },
  isActive: { type: Boolean, default: true },
  refreshTokenHash: { type: String, select: false },
  lastLoginAt: Date,
}, { timestamps: true, collection: 'users' });

const User = mongoose.models.User || mongoose.model('User', userSchema);

function ask(label) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(label, answer => { rl.close(); resolve(answer.trim()); }));
}

function askMasked(label) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    return Promise.reject(new Error('Seeder harus dijalankan dari terminal interaktif agar password dapat dimasukkan dengan aman.'));
  }
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    let value = '';
    readline.emitKeypressEvents(input);
    process.stdout.write(label);
    input.setRawMode(true);
    input.resume();
    const cleanup = () => {
      input.off('keypress', onKeypress);
      input.setRawMode(false);
      process.stdout.write('\n');
    };
    const onKeypress = (character, key = {}) => {
      if (key.ctrl && key.name === 'c') {
        cleanup();
        reject(new Error('Input dibatalkan.'));
      } else if (key.name === 'return' || key.name === 'enter') {
        cleanup();
        resolve(value);
      } else if (key.name === 'backspace') {
        if (value.length) {
          value = value.slice(0, -1);
          process.stdout.write('\b \b');
        }
      } else if (!key.ctrl && !key.meta && character) {
        value += character;
        process.stdout.write('*');
      }
    };
    input.on('keypress', onKeypress);
  });
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI belum diatur di backend/.env');
  const fullName = 'Admin Memo';
  const username = 'admin';
  const email = 'admin.memo@example.com';

  const password = await askMasked('Password admin (minimal 8 karakter): ');
  const confirmation = await askMasked('Ulangi password admin: ');
  if (password.length < 8) throw new Error('Password minimal 8 karakter.');
  if (password !== confirmation) throw new Error('Konfirmasi password tidak cocok.');

  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);
  if (!Number.isInteger(rounds) || rounds < 10 || rounds > 15) throw new Error('BCRYPT_SALT_ROUNDS harus antara 10 dan 15.');

  await mongoose.connect(process.env.MONGODB_URI);
  const existing = await User.findOne({ $or: [{ username }, ...(email ? [{ email }] : [])] });
  if (existing) {
    throw new Error(`Username/email sudah digunakan oleh akun ${existing.role}; tidak ada data yang diubah.`);
  }

  const passwordHash = await bcrypt.hash(password, rounds);
  await User.create({ fullName, username, ...(email ? { email } : {}), passwordHash, role: 'ADMIN', isActive: true });
  process.stdout.write(`Akun ADMIN "${username}" berhasil dibuat. Password tidak ditampilkan.\n`);
}

main()
  .catch(error => {
    process.stderr.write(`Seeder admin gagal: ${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
