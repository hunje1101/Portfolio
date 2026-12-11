/**
 * About 페이지 내용 — 여기만 고치면 데스크톱·모바일 About에 같이 반영돼요.
 *
 * - intro: 소개 문단. 배열의 한 줄 = 한 문단이에요 (문단 사이는 자동으로 한 줄 띄워져요).
 * - experiences / awards / education: 표의 한 줄씩.
 *   year = 연도, name = 내용, type = 오른쪽 칸 (없으면 "-")
 */

export const intro: string[] = [
  "Eunje Heo is a multidisciplinary visual designer based in London, originally from Seoul. She works across identity, editorial and user interface. She is currently studying for MA in the Royal College of Art.",
  "Open to collaborations that push her practice further.",
];

export type CvRow = { year: string; name: string; type: string };

export const experiences: CvRow[] = [
  { year: "2026", name: "Freelance Brand Designer", type: "-" },
  { year: "2025", name: "2025 Hongik University Visual Communication Degree Show, Space Design", type: "Hongik Univ." },
  { year: "2025", name: "LG Crew 5th - Laundry CX Research Team", type: "LG Electronics" },
  { year: "2024", name: "Graphic Design Intern", type: "Studio Roam" },
];

export const awards: CvRow[] = [
  { year: "2025", name: "2025 IDEA Award", type: "Student Featured Finalist" },
  { year: "2025", name: "2025 Graphis Award", type: "Student Silver" },
];

export const education: CvRow[] = [
  { year: "2026~", name: "Royal College of Art, London", type: "MA Visual Communication" },
  { year: "2026–2021", name: "Hongik University, Seoul", type: "BFA Visual Communication Design" },
];
