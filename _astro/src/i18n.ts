// Korean lives at the root, English under /en/, as on the current blog.
export type Lang = 'ko' | 'en';

export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'en' } }];
export const langOf = (url: URL): Lang => (/^\/en(\/|$)/.test(url.pathname) ? 'en' : 'ko');
export const baseOf = (lang: Lang) => (lang === 'en' ? '/en' : '');

const ko = {
  description: '소프트웨어, AI, 광학, 모바일을 다루는 개발 블로그',
  posts: '포스트',
  about: '프로필',
  read: '글 읽기',
  toc: '목차',
  chapters: (n: number) => `목차 ${n}개`,
  previous: '이전 글',
  next: '다음 글',
  top: '맨 위로',
  theme: { toLight: '라이트 모드로 전환', toDark: '다크 모드로 전환' },
  around: '이전 글과 다음 글',
  since: (year: string) => `${year}년부터`,
  art: {
    layers: 'Dart, C ABI, C++ 세 층을 포인터 하나가 관통하는 그림',
    face: '카메라가 본 468개 얼굴 점이 near 평면에 맺히고, 그 뒤에 3D 얼굴 메시가 있는 장면',
    resolution: '점점 촘촘해지는 해상도 측정 줄무늬',
  },
};

const en: typeof ko = {
  description: 'A developer blog on software, AI, optics, and mobile',
  posts: 'Posts',
  about: 'Profile',
  read: 'Read the post',
  toc: 'Contents',
  chapters: (n) => `Contents (${n})`,
  previous: 'Previous post',
  next: 'Next post',
  top: 'Back to top',
  theme: { toLight: 'Switch to light mode', toDark: 'Switch to dark mode' },
  around: 'Previous and next posts',
  since: (year) => `Since ${year}`,
  art: {
    layers: 'One pointer passing through three layers: Dart, C ABI, and C++',
    face: 'A camera projecting 468 face landmarks onto its near plane, with the 3D face mesh behind it',
    resolution: 'Resolution test stripes getting finer and finer',
  },
};

export const texts = { ko, en };
