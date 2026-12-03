import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import puppeteer from 'puppeteer';
import ImageKit from 'imagekit';

@Injectable()
export class PdfService {
  private client() {
    if (!process.env.IMAGEKIT_PUBLIC_KEY || !process.env.IMAGEKIT_PRIVATE_KEY || !process.env.IMAGEKIT_URL_ENDPOINT) {
      throw new ServiceUnavailableException('Konfigurasi ImageKit belum tersedia');
    }
    return new ImageKit({ publicKey: process.env.IMAGEKIT_PUBLIC_KEY, privateKey: process.env.IMAGEKIT_PRIVATE_KEY, urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT });
  }

  signedUrl(path: string) { return this.client().url({ path, signed: true, expireSeconds: 300 }); }
  private escape(value: unknown) { return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  private signatureImage(value: unknown) { return typeof value === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value) ? `<img class="signature-image" src="${value}" alt="Tanda tangan"/>` : ''; }

  async render(memo: any): Promise<Buffer> {
    let browser: any;
    try {
      browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
      const page = await browser.newPage();
      const memoDate = new Date(memo.memoDate);
      const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(memoDate);
      const signatureDate = `Surabaya, ${date}`;
      const signatures = [...(memo.signatories ?? [])].sort((a: any, b: any) => a.order - b.order).map((person: any) =>
        `<div class="sign"><div>${this.escape(signatureDate)}</div><div class="signature-space">${this.signatureImage(person.signatureData)}</div><strong>${this.escape(person.name)}</strong><div>${this.escape(person.position)}</div>${person.organization ? `<div>${this.escape(person.organization)}</div>` : ''}</div>`,
      ).join('');
      const html = `<!doctype html><html lang="id"><meta charset="utf-8"><style>
        @page{size:A4;margin:20mm 22mm 22mm}body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.45;color:#111}
        header{text-align:center;font-weight:bold;font-size:16pt;border-bottom:2px solid #222;padding-bottom:10px;margin-bottom:16px}
        .number{text-align:center;font-size:12pt;margin-top:4px}.meta{display:grid;grid-template-columns:75px 12px 1fr;margin-bottom:16px}.meta div{padding:2px 0}.rule{border-top:1px solid #222;margin:12px 0 18px}
        p{margin:0 0 10px;text-align:justify}table{border-collapse:collapse;width:100%;margin:10px 0;break-inside:auto}tr{break-inside:avoid}th,td{border:1px solid #555;padding:5px 7px}thead{display:table-header-group}
        ul{list-style-type:disc;padding-left:28px}ol{list-style-type:decimal;padding-left:28px}li{display:list-item;margin:4px 0}blockquote{margin-left:22px}
        .signs{display:flex;justify-content:flex-end;margin-top:42px;break-inside:avoid}.sign{text-align:center;min-width:220px}.signature-space{display:flex;height:68px;align-items:center;justify-content:center}.signature-image{max-width:190px;max-height:64px;object-fit:contain}.sign strong{text-decoration:underline}
        footer{position:fixed;bottom:-12mm;text-align:center;width:100%;font-size:9pt}
      </style><header>MEMO INTERNAL<div class="number">${this.escape(memo.memoNumber)}</div></header>
      <section class="meta"><div>Kepada</div><div>:</div><div>${this.escape(memo.to?.displayText)}</div><div>Dari</div><div>:</div><div>${this.escape(memo.fromUnitNameSnapshot)}</div><div>Perihal</div><div>:</div><div>${this.escape(memo.subject)}</div><div>Tanggal</div><div>:</div><div>${this.escape(date)}</div>${memo.ccUnitNameSnapshot ? `<div>Tembusan</div><div>:</div><div>${this.escape(memo.ccUnitNameSnapshot)}</div>` : ''}</section>
      <div class="rule"></div><main>${memo.bodyHtmlSnapshot ?? ''}</main>${memo.attachmentIds?.length ? `<p><strong>Lampiran:</strong> ${memo.attachmentIds.length} berkas</p>` : ''}
      ${signatures ? `<section class="signs">${signatures}</section>` : ''}<footer>RS KORPRI PURA RAHARJA</footer></html>`;
      await page.setContent(html, { waitUntil: 'networkidle0', timeout: 20000 });
      const pdf = await page.pdf({ format: 'A4', printBackground: true, displayHeaderFooter: false, timeout: 30000 });
      if (!pdf.length) throw new Error('PDF kosong');
      return Buffer.from(pdf);
    } finally { await browser?.close(); }
  }

  async renderLetter(letter: any): Promise<Buffer> {
    let browser: any;
    try {
      browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
      const page = await browser.newPage();
      const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(letter.letterDate));
      const paragraphs = String(letter.body ?? '').split(/\r?\n\s*\r?\n/).map((p: string) => `<p>${this.escape(p).replace(/\r?\n/g, '<br>')}</p>`).join('');
      const cc = (letter.ccUnitNames ?? []).length ? `<section class="cc"><strong>Tembusan:</strong><ol>${letter.ccUnitNames.map((name: string) => `<li>${this.escape(name)}</li>`).join('')}</ol></section>` : '';
      const signature = this.signatureImage(letter.signatureSnapshot);
      const html = `<!doctype html><html lang="id"><meta charset="utf-8"><style>
        @page{size:A4;margin:22mm 25mm 24mm}body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.5;color:#111}
        header{text-align:center;font-weight:bold;font-size:15pt;padding-bottom:10px;border-bottom:3px double #111;margin-bottom:14px}header small{display:block;font-size:10pt;font-weight:normal;margin-top:4px}
        .date{text-align:right;margin:18px 0}.recipient{margin:14px 0 20px}.subject{display:grid;grid-template-columns:75px 12px 1fr;margin:14px 0 22px}.subject div{padding:1px 0}
        p{margin:0 0 12px;text-align:justify;text-indent:35px}ol{margin:2px 0;padding-left:22px}li{margin:2px 0}.closing{width:48%;margin:30px 0 0 auto;text-align:center;break-inside:avoid}.sign-space{height:76px;display:flex;align-items:center;justify-content:center}.signature-image{max-width:190px;max-height:70px;object-fit:contain}.closing strong{text-decoration:underline}
        .cc{margin-top:28px;font-size:10pt;break-inside:avoid}
      </style><header>RS KORPRI PURA RAHARJA<small>Surabaya</small></header>
      <div class="date">Surabaya, ${this.escape(date)}</div><div>Nomor&nbsp;&nbsp;: ${this.escape(letter.letterNumber)}</div><div>Lampiran&nbsp;: -</div>
      <section class="subject"><div>Perihal</div><div>:</div><div><strong>${this.escape(letter.subject)}</strong></div></section>
      <div class="recipient">Yth.<br><strong>${this.escape(letter.recipient)}</strong><br>di tempat</div>
      <main>${paragraphs}</main>
      <section class="closing"><div>Hormat kami,</div><div>Sekretariat dan Hukum</div><div class="sign-space">${signature}</div><strong>${this.escape(letter.creatorNameSnapshot)}</strong><div>Sekretariat dan Hukum</div></section>${cc}
      </html>`;
      await page.setContent(html, { waitUntil: 'networkidle0', timeout: 20000 });
      const pdf = await page.pdf({ format: 'A4', printBackground: true, displayHeaderFooter: false, timeout: 30000 });
      if (!pdf.length) throw new Error('PDF kosong');
      return Buffer.from(pdf);
    } finally { await browser?.close(); }
  }

  async generate(memo: any, userId: string) {
    const buffer = await this.render(memo);
    const sequence = String(memo.numbering?.sequence ?? 'memo');
    const year = String(memo.numbering?.year ?? new Date().getFullYear());
    const roman = String(memo.numbering?.monthRoman ?? '');
    const filename = `MEMO-${sequence}-${String(memo.numbering?.unitCode ?? 'SIM-RSPR').replace(/[^A-Za-z0-9-]/g, '-')}-${roman}-${year}.pdf`;
    const upload = await this.client().upload({ file: buffer.toString('base64'), fileName: filename, folder: '/memo-rspr/final', useUniqueFileName: false, tags: ['memo-final'], isPrivateFile: true });
    return { fileName: filename, mimeType: 'application/pdf', size: buffer.length, imagekitFileId: upload.fileId, imagekitUrl: upload.url, imagekitPath: upload.filePath, generatedBy: userId };
  }
}
