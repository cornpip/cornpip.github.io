import { getCollection } from 'astro:content';
import type { Lang } from './i18n';

export const allPosts = async (lang: Lang) =>
  (await getCollection(lang === 'en' ? 'postsEn' : 'posts')).sort((a, b) => +b.data.date - +a.data.date || Number(b.id) - Number(a.id));

const part = (lang: Lang, date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ko-KR', { timeZone: 'Asia/Seoul', ...options }).format(date);

export const year = (date: Date) => part('en', date, { year: 'numeric' });
export const day = (lang: Lang, date: Date) => part(lang, date, { month: 'long', day: 'numeric' });
export const fullDate = (lang: Lang, date: Date) => part(lang, date, { dateStyle: 'long' });

// 1 for short titles, shrinking as they get longer. Latin letters are about half as wide as Hangul.
export const titleFit = (title: string) => {
  const width = [...title].reduce((sum, char) => sum + (char.charCodeAt(0) < 0x1100 ? 0.55 : 1), 0);
  return Math.min(1, 26 / width).toFixed(2);
};

type Heading = { depth: number; slug: string; text: string };

// Older posts start at ### instead of ##, so chapters are the shallowest level used at least twice.
export const chaptersOf = (all: Heading[]) => {
  // The footnote list has a heading for screen readers only; it is not a chapter.
  const headings = all.filter((heading) => heading.slug !== 'footnote-label');
  const top = [1, 2, 3, 4].find((depth) => headings.filter((heading) => heading.depth === depth).length > 1);
  const chapters: (Heading & { sections: Heading[] })[] = [];
  for (const heading of headings) {
    if (heading.depth === top) chapters.push({ ...heading, sections: [] });
    else if (heading.depth === top! + 1) chapters.at(-1)?.sections.push(heading);
  }
  return chapters.length > 2 ? chapters : [];
};

// One or two sentences for search results and link previews, from the post's opening prose.
export const summaryOf = (post: { body?: string; data: { excerpt?: string } }) => {
  if (post.data.excerpt) return post.data.excerpt;
  const text = (post.body ?? '')
    .replace(/```[\s\S]*?```|\$\$[\s\S]*?\$\$|<[^>]+>|\{:[^}]*\}|!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/^\s*(#{1,6} .*|[|>].*|[-*_]{3,})$/gm, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`\\]|^\s*([-*+]|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 150 ? `${text.slice(0, 150).trimEnd()}…` : text;
};
