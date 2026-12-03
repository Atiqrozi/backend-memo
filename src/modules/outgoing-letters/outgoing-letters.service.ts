import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { OutgoingLetter, NumberCounter, Unit, User } from '../../database/schemas';
import { Principal } from '../../common/domain';
import { PdfService } from '../pdf/pdf.service';

const ROMAN = ['', 'I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
@Injectable()
export class OutgoingLettersService {
  constructor(
    @InjectModel(OutgoingLetter.name) private letters: Model<OutgoingLetter>,
    @InjectModel(NumberCounter.name) private counters: Model<NumberCounter>,
    @InjectModel(Unit.name) private units: Model<Unit>,
    @InjectModel(User.name) private users: Model<User>,
    private pdf: PdfService,
  ) {}

  async list() { return this.letters.find().sort({ createdAt: -1 }).lean(); }

  async get(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Surat keluar tidak ditemukan');
    const letter = await this.letters.findById(id).select('+signatureSnapshot').lean();
    if (!letter) throw new NotFoundException('Surat keluar tidak ditemukan');
    return letter;
  }

  async create(input: any, user: Principal) {
    const recipient = String(input.recipient ?? '').trim();
    const subject = String(input.subject ?? '').trim();
    const body = String(input.body ?? '').trim();
    if (!recipient || !subject || !body) throw new BadRequestException('Tujuan, perihal, dan isi surat wajib diisi');
    const ccUnitIds: Types.ObjectId[] = [];
    const ccUnitNames: string[] = [];
    const selectedUnitIds: string[] = [...new Set<string>((input.ccUnitIds ?? []).map((id: unknown) => String(id)))];
    for (const rawId of selectedUnitIds) {
      if (!Types.ObjectId.isValid(rawId)) throw new BadRequestException('Bagian tembusan tidak valid');
      const unit = await this.units.findOne({ _id: rawId, isActive: true }).lean();
      if (!unit) throw new BadRequestException('Bagian tembusan tidak ditemukan');
      ccUnitIds.push(new Types.ObjectId(rawId)); ccUnitNames.push(unit.name);
    }
    const now = input.letterDate ? new Date(input.letterDate) : new Date();
    if (Number.isNaN(now.getTime())) throw new BadRequestException('Tanggal surat tidak valid');
    const year = now.getUTCFullYear(), month = now.getUTCMonth() + 1, key = `OUT-${year}-${String(month).padStart(2, '0')}`;
    const counter = await this.counters.findOneAndUpdate({ key }, { $inc: { value: 1 } }, { upsert: true, new: true });
    const signatureOwner = await this.users.findById(user.userId).select('+signatureData').lean();
    const letterNumber = `${String(counter.value).padStart(3, '0')}/SEKHUM/${ROMAN[month]}/${year}`;
    return this.letters.create({ letterNumber, recipient, subject, ccUnitIds, ccUnitNames, body, letterDate: now, creatorId: new Types.ObjectId(user.userId), creatorNameSnapshot: user.fullName ?? 'Sekhum', signatureSnapshot: signatureOwner?.signatureData });
  }

  async update(id: string, input: any) {
    const letter = await this.letters.findById(id);
    if (!letter) throw new NotFoundException('Surat keluar tidak ditemukan');
    if (input.recipient !== undefined) letter.recipient = String(input.recipient).trim();
    if (input.subject !== undefined) letter.subject = String(input.subject).trim();
    if (input.body !== undefined) letter.body = String(input.body).trim();
    if (input.letterDate !== undefined) {
      const date = new Date(input.letterDate); if (Number.isNaN(date.getTime())) throw new BadRequestException('Tanggal surat tidak valid'); letter.letterDate = date;
    }
    if (input.ccUnitIds !== undefined) {
      const ids: Types.ObjectId[] = []; const names: string[] = [];
      const selectedUnitIds: string[] = [...new Set<string>((input.ccUnitIds ?? []).map((id: unknown) => String(id)))];
      for (const rawId of selectedUnitIds) {
        if (!Types.ObjectId.isValid(rawId)) throw new BadRequestException('Bagian tembusan tidak valid');
        const unit = await this.units.findOne({ _id: rawId, isActive: true }).lean(); if (!unit) throw new BadRequestException('Bagian tembusan tidak ditemukan');
        ids.push(new Types.ObjectId(rawId)); names.push(unit.name);
      }
      letter.ccUnitIds = ids; letter.ccUnitNames = names;
    }
    if (!letter.recipient || !letter.subject || !letter.body) throw new BadRequestException('Tujuan, perihal, dan isi surat wajib diisi');
    return letter.save();
  }

  async remove(id: string) { const result = await this.letters.findByIdAndDelete(id); if (!result) throw new NotFoundException('Surat keluar tidak ditemukan'); return { deleted: true }; }

  async generateDraft(input: any) {
    const endpoint = process.env.CHAT_AI_ENDPOINT;
    const apiKey = process.env.CHAT_AI_API_KEY;
    const model = process.env.CHAT_AI_MODEL;
    if (!endpoint || !apiKey || !model) throw new ServiceUnavailableException('Bantuan AI belum dikonfigurasi. Isi CHAT_AI_ENDPOINT, CHAT_AI_API_KEY, dan CHAT_AI_MODEL di environment backend.');
    const context = [
      `Tujuan surat: ${String(input.recipient ?? '').slice(0, 300)}`,
      `Perihal: ${String(input.subject ?? '').slice(0, 300)}`,
      `Poin atau bahan dari Sekhum: ${String(input.notes ?? '').slice(0, 5000) || '(belum ada)'}`,
    ].join('\n');
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, temperature: 0.4, messages: [
        { role: 'system', content: 'Anda membantu Sekretariat dan Hukum RS Korpri Pura Raharja menyusun draf surat keluar formal berbahasa Indonesia, terutama surat penjajakan, penawaran, atau ajakan kerja sama dengan pihak luar. Hasilkan hanya isi surat dalam teks biasa, tanpa kop surat, nomor, alamat tujuan, perihal, tanda tangan, atau markdown. Gunakan sapaan dan pembuka resmi, jelaskan maksud kerja sama secara santun dan profesional berdasarkan bahan yang diberikan, ajukan tindak lanjut atau diskusi tanpa menganggap kerja sama telah disetujui, lalu tutup dengan sopan. Gunakan placeholder [lengkapi] jika fakta penting belum tersedia. Jangan mengarang fakta, tanggal, nama, keputusan, layanan, atau komitmen.' },
        { role: 'user', content: context },
      ] }), signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new ServiceUnavailableException(`Layanan AI gagal membuat draf (HTTP ${response.status})`);
    const payload = await response.json() as any;
    const text = payload.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) throw new ServiceUnavailableException('Layanan AI tidak mengembalikan isi surat');
    return { body: text.trim(), model };
  }

  async renderPdf(id: string) { return this.pdf.renderLetter(await this.get(id)); }
}
