
import Image from "next/image";

const SIZES = {
  watermark: [260, 216.667],
  "submit-task": [13.333, 16.667],
  "stat-task": [16.5, 18.333],
  "stat-material": [20.167, 17.875],
  "stat-attendance": [18.333, 16.5],
  "stat-grade": [9.167, 18.333],
  assignment: [20, 20],
  "chevron-right": [4.933, 8],
  schedule: [20, 20],
  announcement: [18.333, 14.667],
  search: [15, 15],
  calendar: [13.5, 15],
  chat: [15, 15],
  bell: [14.667, 18.333],
  help: [18.333, 18.333],
  moon: [16.5, 16.5],
  logo: [22, 18],
  home: [13.672, 15.384],
  classes: [18.333, 13.333],
  material: [18.333, 16.25],
  tasks: [15, 16.667],
  quiz: [16.667, 16.667],
  weekly: [15, 16.667],
  attendance: [16.667, 13.667],
  grade: [16.667, 16.667],
  news: [16.667, 13.333],
  profile: [16.667, 16.667],
  prayer: [20, 16.667],
  support: [16.667, 15],
  external: [8.667, 8.667],
  logout: [15, 15],
} as const;

export type StudentIconName = keyof typeof SIZES;

export default function StudentIcon({
  name,
}: {
  name: StudentIconName;
}) {
  const [width, height] = SIZES[name];

  return (
    <Image
      src={`/images/student/${name}.svg`}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      unoptimized
      className="block shrink-0"
    />
  );
}
