#!/bin/bash
#
# qrcode.sh — Prépare les supports imprimés de la soirée en cours.
#
# Lit dans _config.yml l'adresse du site (url), l'accroche et le lieu, puis :
#   - régénère le fichier CNAME à partir du domaine ;
#   - génère dans ~/kismar-qrcodes/ le QR code, l'affiche A4 et une planche
#     de 8 flyers A7 à découper (A4 paysage).
# Ne lance ni hotspot ni Jekyll.
#
# Usage : ./qrcode.sh
# Pour une nouvelle date : modifier url et lieu dans _config.yml, puis relancer.

set -euo pipefail

cd "$(dirname "$0")"
OUTPUT_DIR="$HOME/kismar-qrcodes"
TITRE="PIANO KISMAR"

# --- 1. Vérifier les dépendances ---
for cmd in qrencode ruby base64; do
  if ! command -v "$cmd" &> /dev/null; then
    echo "❌ '$cmd' n'est pas installé."
    exit 1
  fi
done

# --- 2. Lire la soirée en cours dans _config.yml ---
lire_config() {
  ruby -ryaml -e 'puts YAML.safe_load(File.read("_config.yml"))[ARGV[0]].to_s' "$1"
}

# Échappe &, < et > pour insérer un texte dans le HTML
html() {
  sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' <<< "$1"
}

URL=$(lire_config url)
ACCROCHE=$(html "$(lire_config accroche)")
LIEU=$(html "$(lire_config lieu)")

if [[ ! "$URL" =~ ^https?://[^/]+/?$ ]] || [ -z "$ACCROCHE" ] || [ -z "$LIEU" ]; then
  echo "❌ _config.yml doit définir url (ex. https://ines.kismar.net), accroche et lieu."
  exit 1
fi

DOMAIN="${URL#*://}"
DOMAIN="${DOMAIN%/}"

echo "=== Configuration de Kismar ==="
echo "Adresse : $URL"
echo "Lieu    : $LIEU"
echo

# --- 3. Régénérer CNAME ---
if [ "$(cat CNAME 2> /dev/null)" != "$DOMAIN" ]; then
  printf '%s' "$DOMAIN" > CNAME
  echo "→ CNAME mis à jour : $DOMAIN (pense à le commiter)"
else
  echo "→ CNAME déjà à jour"
fi

# --- 4. Générer le QR code (SVG pour l'impression, PNG pour partager) ---
echo "→ Génération du QR code..."
mkdir -p "$OUTPUT_DIR"
qrencode -t SVG --svg-path -o "$OUTPUT_DIR/url-qrcode.svg" "$URL"
qrencode -o "$OUTPUT_DIR/url-qrcode.png" -s 10 "$URL"
QR_SRC="data:image/svg+xml;base64,$(base64 -w 0 "$OUTPUT_DIR/url-qrcode.svg")"
QR_ALT="QR code vers ${DOMAIN}"

# --- 5. Styles communs ---
# Fredoka est intégrée aux pages : elles s'impriment correctement même sans connexion.
police() {
  echo "@font-face { font-family: 'Fredoka'; font-weight: $1; font-style: normal;
    src: url(data:font/woff2;base64,$(base64 -w 0 "assets/fonts/fredoka-latin-$1-normal.woff2")) format('woff2'); }"
}
POLICES="$(police 500)
$(police 600)"

# --- 6. Affiche A4 ---
echo "→ Génération de l'affiche A4..."
cat > "$OUTPUT_DIR/page-site.html" << HTMLEOF
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Piano Kismar — Affiche A4</title>
<style>
${POLICES}
  body { font-family: Arial, Helvetica, sans-serif; background: #fff; color: #000;
         margin: 0; padding: 50px 30px; text-align: center; }
  h1 { font-family: 'Fredoka', 'Trebuchet MS', sans-serif;
       font-weight: 600; font-size: 3.1em; margin: 0 0 0.3em 0; line-height: 1.3; }
  .accroche { font-family: 'Fredoka', 'Trebuchet MS', sans-serif;
              font-weight: 500; font-size: 2.4em; margin: 0 0 30px 0; color: #222; }
  .note { font-size: 1.15em; margin: 0 auto 30px auto; max-width: 500px; line-height: 1.5; }
  img { width: 340px; height: 340px; border: 2px solid #000; padding: 12px; }
  .domaine { margin-top: 30px; font-size: 2.3em; line-height: 1.8; }
</style>
</head>
<body>
  <h1>${TITRE}</h1>
  <p class="accroche">${ACCROCHE}</p>
  <p class="accroche">${LIEU}</p>
  <p class="note">Scannez ce code pour accéder aux paroles.</p>
  <img src="${QR_SRC}" alt="${QR_ALT}">
  <p class="domaine">${DOMAIN}</p>
</body>
</html>
HTMLEOF

# --- 7. Planche de 8 flyers A7 (A4 paysage, 4 colonnes × 2 rangées) ---
echo "→ Génération de la planche de flyers A7..."
FLYER=$(cat << HTMLEOF
  <div class="flyer">
    <p class="titre">${TITRE}</p>
    <p class="accroche">${ACCROCHE}</p>
    <p class="lieu">${LIEU}</p>
    <p class="note">Scannez ce code pour accéder aux paroles.</p>
    <img src="${QR_SRC}" alt="${QR_ALT}">
    <p class="domaine">${DOMAIN}</p>
  </div>
HTMLEOF
)
FLYERS=""
for _ in 1 2 3 4 5 6 7 8; do
  FLYERS+="${FLYER}"$'\n'
done

cat > "$OUTPUT_DIR/flyers-a7.html" << HTMLEOF
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Piano Kismar — Flyers A7 à découper</title>
<style>
${POLICES}
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #000; }
  body { font-family: Arial, Helvetica, sans-serif; }

  /* Une page A4 paysage découpée en 8 vignettes A7 (74 × 105 mm) */
  .planche { width: 297mm; height: 210mm; overflow: hidden;
             display: grid; grid-template-columns: repeat(4, 1fr);
             grid-template-rows: repeat(2, 1fr); }

  /* Traits de coupe entre les vignettes uniquement */
  .flyer { padding: 6mm; display: flex; flex-direction: column;
           align-items: center; justify-content: center; text-align: center; }
  .flyer:not(:nth-child(4n)) { border-right: 0.2mm dashed #999; }
  .flyer:nth-child(-n+4) { border-bottom: 0.2mm dashed #999; }

  .flyer p { margin: 0; }
  .titre { font-family: 'Fredoka', 'Trebuchet MS', sans-serif; font-weight: 600;
           font-size: 20pt; line-height: 1.1; margin-bottom: 2mm !important; }
  .accroche, .lieu { font-family: 'Fredoka', 'Trebuchet MS', sans-serif;
                     font-weight: 500; line-height: 1.2; color: #222; }
  .accroche { font-size: 10.5pt; }
  .lieu { font-size: 13pt; margin-top: 0.5mm !important; }
  .note { font-size: 7.5pt; margin: 3mm 0 1mm !important; }
  .flyer img { width: 45mm; height: 45mm; }
  .domaine { font-size: 11.5pt; font-weight: bold; margin-top: 1mm !important; }

  /* À l'écran seulement : la feuille posée sur un fond gris et le mode d'emploi */
  .consignes { display: none; }
  @media screen {
    body { background: #ccc; padding: 10mm 0; }
    .planche { margin: 0 auto; background: #fff; box-shadow: 0 2mm 6mm rgba(0, 0, 0, .3); }
    .consignes { display: block; max-width: 297mm; margin: 0 auto 6mm;
                 font-size: 11pt; line-height: 1.5; }
  }
</style>
</head>
<body>
  <p class="consignes">À imprimer en <strong>A4 paysage</strong>, à l'échelle <strong>100 %</strong>,
    sans marges ni en-têtes et pieds de page. Découper le long des pointillés :
    3 coupes verticales et 1 horizontale.</p>
  <div class="planche">
${FLYERS}  </div>
</body>
</html>
HTMLEOF

echo
echo "✓ Fichiers générés dans : $OUTPUT_DIR"
echo "  - url-qrcode.svg / .png  (QR code seul)"
echo "  - page-site.html         (affiche A4)"
echo "  - flyers-a7.html         (8 flyers A7 à découper)"
echo
echo "=== Prêt pour Kismar ! ==="
