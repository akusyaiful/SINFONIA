
import Image from "next/image";

const SIZES = {
  logo: [22, 18],
  help: [15, 15],
  book: [27.5, 24.375],
  compass: [40, 40],
  bookmark: [17.5, 22.5],
  sparkles: [18.333, 18.333],
} as const;

export type NotFoundIconName =
  keyof typeof SIZES;

export default function NotFoundIcon({
  name,
}: {
  name: NotFoundIconName;
}) {
  const [width, height] = SIZES[name];

  return (
    <Image
      src={`/images/not-found/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      className="block shrink-0"
    />
  );
}
