import { content } from './content';

const about = content.pages.find((page) => page.slug === 'about-us')?.content || '';
const portraits: Record<string, string> = {
  'Kyaw Lin': '/media/team/kyaw-lin-portrait-v2.png',
  'Myint Zaw': '/media/team/myint-zaw-portrait-v2.png',
  'Win Thein': '/media/team/win-thein-portrait-v2.png',
};
export const companyStory =
  content.pages.find((page) => page.slug === 'home')?.content.split('<h2>About Us</h2>')[0] || '';
// Keep the original names, portraits and complete biographies from the WordPress snapshot.
export const directors = Array.from(
  about.matchAll(
    /<img[^>]+src="([^"]+)"[^>]*>\s*<h2>Research Director<\/h2>\s*<h2>([^<]+)<\/h2>\s*<p>([\s\S]*?)<\/p>/g,
  ),
  (match) => ({
    name: match[2]!,
    photo: portraits[match[2]!.trim()] || match[1]!,
    originalPhoto: match[1]!,
    biography: `<p>${match[3]!}</p>`,
  }),
);
export const consultancyTeam =
  about.match(/<h2>Consultancy Team\s*<\/h2>\s*(<ul>[\s\S]*?<\/ul>)/)?.[1] || '';
