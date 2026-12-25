// 홈 화면의 대표 글. 순서대로 큰 녹색, 분홍, 검정 자리에 들어간다.
//   id   글 번호 (주소 /posts/174/ 의 174)
//   lead 소개 문장, 한국어와 영어. 큰 자리에만 나온다. 없으면 생략
//   art  그림: 'layers' | 'face' | 'resolution'. 없으면 제목만 나온다
type Featured = { id: string; lead?: { ko: string; en: string }; art?: 'layers' | 'face' | 'resolution' };

export const featured: [Featured, Featured, Featured] = [
  {
    id: '174',
    lead: {
      ko: '네이티브 코드를 다루면 Flutter로 할 수 있는 일이 한층 넓어진다. Flutter Korea 2026 발표를 글로 옮겼다.',
      en: 'Working with native code opens up much more of what Flutter can do. Adapted from my Flutter Korea 2026 talk.',
    },
    art: 'layers',
  },
  { id: '168', art: 'face' },
  { id: '165', art: 'resolution' },
];
