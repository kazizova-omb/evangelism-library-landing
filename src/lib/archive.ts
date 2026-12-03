// The GC Evangelism archive: resources from the former gcevangelism.net/resources page, kept in their
// original form (Justin, Dec 2026: direct download, no registration, no licence notice).
// Files: public/archive/<lang>/<file>. Downloads go through /dl/<lang>/<file> (functions/dl/[[path]].ts),
// which counts them and serves the file. The English page lists the English items; the Spanish page lists
// the Spanish items first, then the English ones.
// Not carried over: "What Might Have Been…Can Be" (the 2015 "100 Days of Prayer" invitation, a Vimeo video).

export type ArchiveCategory = 'outreach' | 'preaching' | 'leadership' | 'spanish';
export type ArchiveFormat = 'pdf' | 'doc' | 'pptx';

export interface ArchiveItem {
  title: string;
  author?: string;
  lang: 'en' | 'es';
  category: ArchiveCategory;
  /** file names in public/archive/<lang>/ */
  files: string[];
}

export const ARCHIVE: ArchiveItem[] = [
  { title: 'Pulpits of Hope', author: 'Robert Costa', lang: 'en', category: 'outreach', files: ['pulpits-of-hope.pdf', 'pulpits-of-hope.doc'] },
  { title: 'Projects of Kindness', author: 'Robert Costa', lang: 'en', category: 'outreach', files: ['projects-of-kindness.pdf'] },
  { title: 'It’s Time', lang: 'en', category: 'outreach', files: ['its-time.pdf', 'its-time.doc'] },
  { title: 'Witnessing for Jesus', lang: 'en', category: 'outreach', files: ['witnessing-for-jesus.pdf', 'witnessing-for-jesus.doc'] },

  { title: 'How To Make An Attractive Presentation', author: 'Pastor Denison Moura', lang: 'en', category: 'preaching', files: ['building-presentations.pdf'] },
  { title: 'Great Stories for Gaining Decisions', author: 'Pastor Louis Torres', lang: 'en', category: 'preaching', files: ['great-stories-for-gaining-decisions.pdf'] },
  { title: 'Symbols in Revelation', lang: 'en', category: 'preaching', files: ['symbols-in-revelation.pdf', 'symbols-in-revelation.doc'] },

  { title: 'Pastoral Burnout', author: 'Janos Kovac-Biro, Trans-European Division', lang: 'en', category: 'leadership', files: ['burnout-by-janos-kovac-biro.pptx'] },

  { title: 'Seminario sobre la Ley Dominical', author: 'Humberto Treiyer y Robert Costa', lang: 'es', category: 'spanish', files: ['seminario-ley-dominical.pdf'] },
  { title: 'Cronología de la vida de Jesús', author: 'Pr. Carlos Rando', lang: 'es', category: 'spanish', files: ['cronologia-de-la-vida-de-jesus.pdf'] },
  { title: 'Los siete errores del dispensacionalismo', author: 'Varner J. Johns', lang: 'es', category: 'spanish', files: ['los-siete-errores-del-dispensacionalismo.pdf'] },
];

/** Every downloadable path, as "<lang>/<file>"; the download counter only serves these. */
export const ARCHIVE_PATHS: string[] = ARCHIVE.flatMap((i) => i.files.map((f) => `${i.lang}/${f}`));

export function formatOf(file: string): ArchiveFormat {
  const ext = file.split('.').pop()!.toLowerCase();
  return ext === 'doc' || ext === 'docx' ? 'doc' : ext === 'pptx' || ext === 'ppt' ? 'pptx' : 'pdf';
}
