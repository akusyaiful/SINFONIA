#!/usr/bin/env bash
# Mengunduh 17 aset halaman login dari Figma ("03 - Login Desktop") ke public/images/login/.
#
# Jalankan dari root proyek:  bash scripts/download-login-assets.sh
# URL dari Figma bersifat sementara (kedaluwarsa 7 hari sejak dibuat, 1 Des 2026).
# Jika sudah kedaluwarsa, minta URL baru lewat get_design_context pada node 1:2.
set -euo pipefail

BASE="https://www.figma.com/api/mcp/asset/eb06ed21-ad44-4b4e-a4c6-9048d67f6465"
OUT="public/images/login"
mkdir -p "$OUT"

download() { # <file di Figma> <nama lokal>
  curl -fsSL --retry 2 -o "$OUT/$2" "$BASE/$1"
  [ -s "$OUT/$2" ] || { echo "GAGAL (file kosong): $2" >&2; exit 1; }
  echo "ok  $2"
}

download 22ffe.png kepala-madrasah.png
download abf89.svg logo-madrasah.svg
download 5e885.svg badge-verified.svg
download 3823f.svg role-administrator.svg
download 96a7d.svg role-guru.svg
download 7f4a8.svg role-siswa.svg
download 5e544.svg role-wali.svg
download a2443.svg info-note.svg
download 55c1f.svg help-support.svg
download 24630.svg hint-id-card.svg
download ac65a.svg input-email.svg
download 735af.svg input-lock.svg
download c1244.svg toggle-visibility.svg
download b5bd9.svg checkbox-check.svg
download 24f90.svg ssl-lock.svg
download 03d99.svg arrow-right.svg
download 19d08.svg help-circle.svg
download cf129.svg whatsapp.svg

echo "Selesai: 18 file di $OUT"
