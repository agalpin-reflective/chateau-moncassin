#!/bin/sh
# Rend l'affiche en PDF, puis en PNG de contrôle. Usage : sh affiche/rendre.sh
#   affiche-cercle-des-parrains-A4.pdf               210 × 297 mm, pour une impression de bureau ou un envoi par email
#   affiche-cercle-des-parrains-A4-fonds-perdus.pdf  216 × 303 mm, 3 mm de fonds perdus de chaque côté, pour l'imprimeur
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SOURCE="affiche-cercle-des-parrains.html"
BLEED=".fonds-perdus.html"
print() {
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=4000 --print-to-pdf="$2" "file://$PWD/$1" 2>/dev/null
}
print "$SOURCE" "affiche-cercle-des-parrains-A4.pdf"
sed -e 's/--bleed: 0mm/--bleed: 3mm/' -e 's/size: 210mm 297mm/size: 216mm 303mm/' "$SOURCE" > "$BLEED"
print "$BLEED" "affiche-cercle-des-parrains-A4-fonds-perdus.pdf"
rm -f "$BLEED"
sips -s format png --resampleHeight 2200 "affiche-cercle-des-parrains-A4.pdf" --out "apercu.png" >/dev/null
echo "PDF et apercu.png écrits dans $PWD"
