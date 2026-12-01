
import Image from "next/image";

const SIZES = {
  logo: [22, 18.333],
  support: [15, 13.5],
  verified: [16.5, 15.75],
  close: [10.5, 10.5],
  shield: [18.667, 23.333],
  password: [16.667, 16.667],
  visibility: [18.333, 12.5],
  match: [12.775, 7.015],
  confirm: [13.333, 16.667],
  check: [16.667, 16.667],
  back: [12, 12],
  lock: [10.667, 14],
  help: [13.333, 13.333],
} as const;

export type ChangePasswordIconName =
  keyof typeof SIZES;

export default function ChangePasswordIcon({
  name,
}: {
  name: ChangePasswordIconName;
}) {
  const [width, height] = SIZES[name];

  return (
    <Image
      src={`/images/change-password/${name}.svg`}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      className="block shrink-0"
    />
  );
}
