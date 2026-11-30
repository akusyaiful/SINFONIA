import Image from "next/image";

/**
 * Ikon/aset dari Figma yang disimpan di public/images/login/<nama>.svg.
 * Ukuran (lebar × tinggi) mengikuti desain dan tidak boleh diubah dari luar,
 * supaya aset tidak terdistorsi. Atur posisi lewat wrapper-nya.
 */
const SIZES = {
  "logo-madrasah": [24, 20],
  "badge-verified": [12.83, 12.25],
  "role-administrator": [18, 20],
  "role-guru": [22, 16],
  "role-siswa": [22, 18],
  "role-wali": [20.5, 20],
  "info-note": [11.67, 11.67],
  "help-support": [13.33, 12],
  "hint-id-card": [15, 15],
  "input-email": [16.67, 13.33],
  "input-lock": [13.33, 17.5],
  "toggle-visibility": [18.33, 12.5],
  "checkbox-check": [16, 16],
  "ssl-lock": [9.33, 12.25],
  "arrow-right": [12, 12],
  "help-circle": [15, 15],
  whatsapp: [13.33, 13.33],
} as const satisfies Record<string, readonly [number, number]>;

export type AssetName = keyof typeof SIZES;

export default function AssetIcon({ name }: { name: AssetName }) {
  const [width, height] = SIZES[name];
  return (
    <Image
      src={`/images/login/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      className="block shrink-0"
    />
  );
}
