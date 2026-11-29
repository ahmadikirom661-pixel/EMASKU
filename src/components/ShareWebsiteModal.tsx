import React, { useState } from 'react';
import { Copy, Check, Globe, X, Share2 } from 'lucide-react';

interface ShareWebsiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolName: string;
  topic: string;
}

export function ShareWebsiteModal({
  isOpen,
  onClose,
  schoolName,
  topic,
}: ShareWebsiteModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  if (!isOpen) return null;

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : '';

  const waMessage = `Assalamu'alaikum anak-anak kelas 9 ${schoolName}. Silakan buka website media pembelajaran interaktif PAI & STEM 3D topik "${topic}" melalui tautan berikut:\n${currentUrl}\n\nKerjakan Lab STEM 3D dan 4 Level Tantangan, lalu unduh laporan PDF hasil belajarmu.`;

  const copyText = async (text: string, which: 'url' | 'wa') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'url') {
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2000);
      } else {
        setCopiedWa(true);
        setTimeout(() => setCopiedWa(false), 2000);
      }
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl animate-pop-in space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-emerald-700" />
            <h2 id="share-modal-title" className="text-lg font-bold text-slate-900">
              Akses Online & Bagikan Website
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Tutup dialog bagikan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Media pembelajaran ini sudah berjalan online sebagai aplikasi web interaktif (lengkap
          dengan animasi 3D STEM dan laporan PDF) yang bisa langsung dibuka lewat browser HP maupun
          laptop siswa.
        </p>

        {/* Live URL Box */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Tautan Website Aktif Saat Ini
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={currentUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-mono-num text-slate-800"
            />
            <button
              type="button"
              onClick={() => copyText(currentUrl, 'url')}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 whitespace-nowrap"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUrl ? 'Tersalin' : 'Salin Link'}</span>
            </button>
          </div>
        </div>

        {/* WhatsApp Broadcast Template */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700">
              Pesan Siap Kirim ke Grup Kelas (WhatsApp / Classroom)
            </label>
            <button
              type="button"
              onClick={() => copyText(waMessage, 'wa')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
            >
              {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedWa ? 'Pesan Tersalin' : 'Salin Pesan'}</span>
            </button>
          </div>
          <textarea
            readOnly
            rows={4}
            value={waMessage}
            className="w-full p-3 rounded-xl border border-slate-200 bg-[#F8FAF7] text-xs text-slate-700"
          />
        </div>

        {/* Publish Tip */}
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed">
          <strong>Catatan Publikasi Guru:</strong> Jika membuka dari editor Google AI Studio,
          gunakan tombol <strong>Share / Publish</strong> di pojok kanan atas AI Studio agar siswa
          mendapatkan tautan publik yang bisa diakses tanpa login editor.
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
