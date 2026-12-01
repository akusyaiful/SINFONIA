
import Image from "next/image";

const SIZES = {
  "logo-madrasah": [24, 20],
  "badge-verified": [12.833, 12.25],
  "role-administrator": [18, 20],
  "role-guru": [22, 16],
  "role-siswa": [22, 18],
  "role-wali": [20.5, 20],
  "info-note": [11.667, 11.667],
  "help-support": [13.333, 12],
  "hint-id-card": [15, 15],
  "input-email": [16.667, 13.333],
  "input-lock": [13.333, 17.5],
  "toggle-visibility": [18.333, 12.5],
  "checkbox-check": [16, 16],
  "ssl-lock": [9.333, 12.25],
  "arrow-right": [12, 12],
  "help-circle": [15, 15],
  whatsapp: [13.333, 13.333],
} as const satisfies Record<
  string,
  readonly [number, number]
>;

export type AssetName = keyof typeof SIZES;

export default function AssetIcon({
  name,
}: {
  name: AssetName;
}) {
  const [width, height] = SIZES[name];

  return (
    <Image
      src={`/images/login/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      unoptimized
      className="block shrink-0"
    />
  );
}
