import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export type PdfExportChannel = 'capacitor-share' | 'capacitor-saved' | 'browser-blob';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const comma = res.indexOf(',');
      if (comma >= 0) {
        resolve(res.slice(comma + 1));
      } else {
        reject(new Error('Gagal mengonversi PDF ke base64.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Gagal membaca data PDF.'));
    reader.readAsDataURL(blob);
  });
}

export function downloadBlobInBrowser(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportPdfFile(
  blob: Blob,
  fileName: string,
  meta?: { title?: string; text?: string },
): Promise<PdfExportChannel> {
  if (!Capacitor.isNativePlatform()) {
    downloadBlobInBrowser(blob, fileName);
    return 'browser-blob';
  }

  try {
    const base64Data = await blobToBase64(blob);

    // Simpan ke Cache terlebih dahulu untuk Share sheet Android (tanpa perlu izin storage legacy)
    const cacheFile = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });

    // Simpan salinan cadangan di folder Documents milik aplikasi jika didukung
    try {
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Documents,
        recursive: true,
      });
    } catch {
      // Abaikan jika perangkat membatasi Documents scoped storage; file Cache tetap bisa dibagikan
    }

    try {
      const canShareRes = await Share.canShare();
      if (canShareRes.value) {
        await Share.share({
          title: meta?.title || fileName,
          text: meta?.text || 'Laporan hasil belajar Fraction Adventure',
          files: [cacheFile.uri],
          dialogTitle: 'Simpan atau Bagikan Laporan PDF',
        });
        return 'capacitor-share';
      }
    } catch (shareErr) {
      const msg = shareErr instanceof Error ? shareErr.message.toLowerCase() : '';
      if (msg.includes('cancel')) {
        return 'capacitor-saved';
      }
    }

    return 'capacitor-saved';
  } catch {
    // Fallback terakhir ke Blob download apabila plugin native tidak tersedia
    downloadBlobInBrowser(blob, fileName);
    return 'browser-blob';
  }
}
