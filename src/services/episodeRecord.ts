import { EPISODES } from '../data/episodes';
import {
  EpisodeReport,
  MissionId,
  MissionResult,
  ParticipantProfile,
  WrongAttempt,
} from '../types/game';
import { exportPdfFile, PdfExportChannel } from './pdfExport';

export const PROFILE_KEY = 'fractionAdventure.participant.v1';
export const RESULTS_KEY = 'fractionAdventure.results.v1';

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getParticipantProfile(): ParticipantProfile | null {
  const data = readJSON<Partial<ParticipantProfile> | null>(PROFILE_KEY, null);
  if (!data || typeof data !== 'object' || typeof data.name !== 'string' || !data.name.trim()) {
    return null;
  }
  return {
    name: data.name.trim(),
    className: typeof data.className === 'string' ? data.className.trim() : '',
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
  };
}

export function saveParticipantProfile(name: string, className: string): ParticipantProfile | null {
  const trimmedName = name.trim();
  if (!trimmedName) return null;
  const profile: ParticipantProfile = {
    name: trimmedName,
    className: className.trim(),
    updatedAt: new Date().toISOString(),
  };
  const ok = writeJSON(PROFILE_KEY, profile);
  return ok ? profile : null;
}

export function getAllResults(): MissionResult[] {
  const saved = readJSON<unknown>(RESULTS_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (item): item is MissionResult =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as MissionResult).episode === 'number' &&
      typeof (item as MissionResult).mission === 'string' &&
      typeof (item as MissionResult).name === 'string',
  );
}

function recordKey(record: {
  name: string;
  className: string;
  episode: number;
  mission: MissionId;
}): string {
  return `${record.name}-${record.className || ''}-${record.episode}-${record.mission}`;
}

export function getResultsForParticipant(profile: ParticipantProfile | null): MissionResult[] {
  const name = profile?.name || 'Pengguna';
  const className = profile?.className || '';
  return getAllResults().filter(
    (item) => item.name === name && (item.className || '') === className,
  );
}

export function getEpisodeResults(
  episode: number,
  profile: ParticipantProfile | null,
): MissionResult[] {
  return getResultsForParticipant(profile).filter((item) => item.episode === episode);
}

export function saveMissionRecord(
  record: Partial<MissionResult> & { episode: number; mission: MissionId },
): MissionResult[] {
  const records = getAllResults();
  const profile = getParticipantProfile();
  const hasAttempts = Array.isArray(record.wrongAnswers);

  const normalized: MissionResult = {
    name: record.name || profile?.name || 'Pengguna',
    className: record.className ?? profile?.className ?? '',
    episode: record.episode,
    mission: record.mission,
    title: record.title || `Episode ${record.episode} · ${record.mission}`,
    status: record.status || 'in_progress',
    startedAt: record.startedAt || new Date().toISOString(),
    completedAt: record.completedAt,
    score: record.score ?? null,
    competencies: record.competencies || [],
    summary: record.summary || '',
    page: record.page,
    wrongAnswers: hasAttempts ? (record.wrongAnswers as WrongAttempt[]) : [],
  };

  const key = recordKey(normalized);
  const index = records.findIndex((item) => recordKey(item) === key);

  if (index < 0) {
    records.push(normalized);
  } else {
    if (!hasAttempts) {
      normalized.wrongAnswers = records[index].wrongAnswers || [];
    }
    records[index] = { ...records[index], ...normalized };
  }

  writeJSON(RESULTS_KEY, records);
  return records;
}

export function recordWrongAttempt(
  episode: number,
  mission: MissionId,
  attempt: Omit<WrongAttempt, 'answeredAt'>,
): MissionResult[] {
  const profile = getParticipantProfile();
  const records = getAllResults();
  const key = recordKey({
    name: profile?.name || 'Pengguna',
    className: profile?.className || '',
    episode,
    mission,
  });
  const previous = records.find((item) => recordKey(item) === key);
  const episodeMeta = EPISODES.find((ep) => ep.id === episode);
  const missionMeta = episodeMeta?.missions.find((m) => m.id === mission);

  return saveMissionRecord({
    ...previous,
    episode,
    mission,
    title: previous?.title || missionMeta?.title || `Episode ${episode} · ${mission}`,
    status: previous?.status || 'in_progress',
    startedAt: previous?.startedAt || new Date().toISOString(),
    wrongAnswers: [
      ...(previous?.wrongAnswers || []),
      {
        ...attempt,
        answeredAt: new Date().toISOString(),
      },
    ],
  });
}

export function markMissionCompleted(
  episode: number,
  mission: MissionId,
  payload: {
    score: number;
    summary: string;
    competencies?: string[];
  },
): MissionResult[] {
  const profile = getParticipantProfile();
  const records = getAllResults();
  const key = recordKey({
    name: profile?.name || 'Pengguna',
    className: profile?.className || '',
    episode,
    mission,
  });
  const previous = records.find((item) => recordKey(item) === key);
  const episodeMeta = EPISODES.find((ep) => ep.id === episode);
  const missionMeta = episodeMeta?.missions.find((m) => m.id === mission);
  const now = new Date().toISOString();

  return saveMissionRecord({
    ...previous,
    episode,
    mission,
    title: missionMeta?.title || `Episode ${episode} · ${mission}`,
    status: 'completed',
    startedAt: previous?.startedAt || now,
    completedAt: now,
    score: payload.score,
    competencies: payload.competencies ?? previous?.competencies ?? [],
    summary: payload.summary,
    wrongAnswers: previous?.wrongAnswers || [],
  });
}

export function getMissionUnlockStatus(
  episode: number,
  results: MissionResult[],
): Record<MissionId, { unlocked: boolean; completed: boolean; result?: MissionResult }> {
  const byId = new Map<MissionId, MissionResult>();
  for (const r of results) {
    if (r.episode === episode) {
      byId.set(r.mission, r);
    }
  }

  const isDone = (id: MissionId): boolean => {
    const rec = byId.get(id);
    return Boolean(rec && (rec.status === 'completed' || rec.completedAt));
  };

  const m1Done = isDone('M1');
  const m2Done = isDone('M2');
  const m3Done = isDone('M3');
  const m4Done = isDone('M4');
  const refDone = isDone('Reflection');

  return {
    M1: { unlocked: true, completed: m1Done, result: byId.get('M1') },
    M2: { unlocked: m1Done, completed: m2Done, result: byId.get('M2') },
    M3: { unlocked: m2Done, completed: m3Done, result: byId.get('M3') },
    M4: { unlocked: m3Done, completed: m4Done, result: byId.get('M4') },
    Reflection: {
      unlocked: m1Done && m2Done && m3Done && m4Done,
      completed: refDone,
      result: byId.get('Reflection'),
    },
  };
}

function toAscii(value: unknown): string {
  return String(value ?? '')
    .replace(/[½]/g, '1/2')
    .replace(/[¼]/g, '1/4')
    .replace(/[¾]/g, '3/4')
    .replace(/[⅓]/g, '1/3')
    .replace(/[⅔]/g, '2/3')
    .replace(/[⅛]/g, '1/8')
    .replace(/[×·]/g, 'x')
    .replace(/[÷]/g, '/')
    .replace(/[≠]/g, '!=')
    .replace(/[≤]/g, '<=')
    .replace(/[≥]/g, '>=')
    .replace(/[≈]/g, '~')
    .replace(/[→➜]/g, '->')
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapLine(value: string, width = 88): string[] {
  const text = toAscii(value);
  if (!text) return [''];
  const output: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (word.length > width) {
      if (line) output.push(line);
      line = '';
      for (let index = 0; index < word.length; index += width) {
        output.push(word.slice(index, index + width));
      }
    } else if (!line) {
      line = word;
    } else if (`${line} ${word}`.length <= width) {
      line += ` ${word}`;
    } else {
      output.push(line);
      line = word;
    }
  }
  if (line) output.push(line);
  return output;
}

function buildReportLines(report: EpisodeReport): string[] {
  const lines = [
    `FRACTION ADVENTURE - LAPORAN EPISODE ${report.episode}`,
    `Peserta: ${report.participant.name}`,
    `Kelas: ${report.participant.className || '-'}`,
    `Tanggal unduh: ${report.exportedAt}`,
    `Misi selesai: ${report.completedMissionCount} dari 4`,
    '',
  ];

  if (!report.results.length) {
    lines.push('Belum ada hasil misi yang tercatat untuk episode ini.');
  }

  for (const result of report.results) {
    const completed = result.status === 'completed' || Boolean(result.completedAt);
    lines.push(`${result.mission} - ${result.title || 'Fraction Adventure'}`);
    lines.push(`Status: ${completed ? 'Selesai' : 'Sedang berlangsung'}`);
    if (result.score !== null && result.score !== undefined) {
      lines.push(`Skor: ${result.score}`);
    }
    if (result.completedAt) {
      lines.push(`Selesai pada: ${result.completedAt}`);
    }
    if (result.summary) {
      lines.push(`Ringkasan: ${result.summary}`);
    }
    if (result.competencies?.length) {
      lines.push(`Kompetensi: ${result.competencies.join('; ')}`);
    }
    lines.push(`Jawaban salah/belum lengkap: ${(result.wrongAnswers || []).length}`);
    for (const [index, attempt] of (result.wrongAnswers || []).entries()) {
      lines.push(`  Percobaan ${index + 1} - ${attempt.outcome.toUpperCase()} - ${attempt.answeredAt}`);
      lines.push(`  Adegan: ${attempt.step}`);
      if (attempt.prompt) lines.push(`  Petunjuk soal: ${attempt.prompt}`);
      lines.push(`  Umpan balik: ${attempt.feedback}`);
      if (attempt.answer.clicked) lines.push(`  Jawaban diklik: ${attempt.answer.clicked}`);
      if (attempt.answer.selected?.length) {
        lines.push(`  Pilihan: ${attempt.answer.selected.join('; ')}`);
      }
      for (const field of attempt.answer.fields || []) {
        lines.push(`  ${field.label}: ${field.value}`);
      }
    }
    lines.push('');
  }

  return lines.flatMap((line) => wrapLine(line));
}

function createPDFBlob(lines: string[]): Blob {
  const pageLines: string[][] = [];
  for (let index = 0; index < lines.length; index += 50) {
    pageLines.push(lines.slice(index, index + 50));
  }
  if (!pageLines.length) pageLines.push([]);

  const objects: string[] = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  const pageRefs: string[] = [];

  pageLines.forEach((linesOnPage, index) => {
    const pageObject = 4 + index * 2;
    const contentObject = pageObject + 1;
    pageRefs.push(`${pageObject} 0 R`);
    const stream = [
      'BT',
      '/F1 10 Tf',
      '50 792 Td',
      '14 TL',
      ...linesOnPage.map((line) => `(${line.replace(/[\\()]/g, '\\$&')}) Tj T*`),
      'ET',
    ].join('\n');
    objects[pageObject] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObject} 0 R >>`;
    objects[contentObject] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });

  objects[2] = `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pageLines.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let index = 1; index < objects.length; index += 1) {
    offsets[index] = pdf.length;
    pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let index = 1; index < objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function buildEpisodeReport(episode: number, profile: ParticipantProfile | null): EpisodeReport {
  const name = profile?.name || 'Pengguna';
  const className = profile?.className || '';
  const results = getEpisodeResults(episode, profile);
  const completedMissionCount = results.filter(
    (item) => (item.status === 'completed' || Boolean(item.completedAt)) && item.mission !== 'Reflection',
  ).length;

  return {
    episode,
    participant: { name, className },
    exportedAt: new Date().toISOString(),
    completedMissionCount,
    results,
  };
}

export async function downloadEpisodeReportPDF(
  episode: number,
  profile: ParticipantProfile | null,
): Promise<{ fileName: string; report: EpisodeReport; channel: PdfExportChannel }> {
  const report = buildEpisodeReport(episode, profile);
  const blob = createPDFBlob(buildReportLines(report));
  const safeName =
    (profile?.name || 'pengguna').replace(/[<>:"/\\|?*\x00-\x1F]/g, '-').trim() || 'pengguna';
  const fileName = `fraction-adventure-episode-${episode}-${safeName}.pdf`;

  const channel = await exportPdfFile(blob, fileName, {
    title: `Laporan Fraction Adventure - Episode ${episode}`,
    text: `Hasil belajar Episode ${episode} untuk ${report.participant.name}`,
  });

  return { fileName, report, channel };
}
