#!/bin/bash
#
# qrcode.sh — Génère le QR code du site en ligne (https://<domaine>) et une page
# à imprimer pour y accéder, dans ~/kismar-qrcodes/. Ne lance ni hotspot ni Jekyll.
#
# Usage : ./qrcode.sh <domaine>
# Exemple : ./qrcode.sh odixverres.kismar.net

set -euo pipefail

# --- Paramètres ---
DOMAIN="${1:?Usage: $0 <domaine>}"
OUTPUT_DIR="$HOME/kismar-qrcodes"

mkdir -p "$OUTPUT_DIR"

echo "=== Configuration de Kismar ==="
echo "Domaine cible   : $DOMAIN"
echo

# --- 1. Vérifier les dépendances ---
if ! command -v "qrencode" &> /dev/null; then
  echo "❌ 'qrencode' n'est pas installé."
  exit 1
fi

# --- 2. Générer le QR code ---
echo "→ Génération du QR code..."
qrencode -o "$OUTPUT_DIR/url-qrcode.png" -s 10 "https://${DOMAIN}"

# --- 3. Générer la page à imprimer ---
echo "→ Génération de la page à imprimer..."
URL_B64=$(base64 -w 0 "$OUTPUT_DIR/url-qrcode.png")

TITRE="PIANO KISMAR"

# Style commun, pensé pour l'impression noir et blanc sur fond blanc
STYLE_COMMUN=$(cat << 'CSSEOF'
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&display=swap');
  body { font-family: Arial, Helvetica, sans-serif; background: #fff; color: #000;
         margin: 0; padding: 50px 30px; text-align: center; }
  h1 { font-family: 'Fredoka', 'Trebuchet MS', 'Comic Sans MS', sans-serif;
       font-weight: 600; font-size: 3.1em; margin: 0 0 0.3em 0; line-height: 1.3; }
  h2 { font-family: 'Fredoka', 'Trebuchet MS', 'Comic Sans MS', sans-serif;
       font-weight: 500; font-size: 2.4em; margin: 0 0 30px 0; color: #222; }
  .note { font-size: 1.15em; margin: 0 auto 30px auto; max-width: 500px; line-height: 1.5; }
  img { width: 340px; height: 340px; border: 2px solid #000; padding: 12px; }
  .details { margin-top: 30px; font-size: 2.3em; line-height: 1.8; }
  .details strong { font-weight: bold; }
CSSEOF
)

# --- Page : accès au site ---
cat > "$OUTPUT_DIR/page-site.html" << HTMLEOF
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Piano Kismar — Accéder au site</title>
<style>
${STYLE_COMMUN}
</style>
</head>
<body>
  <h1>${TITRE}</h1>
  <h2>On chante, on boit, on s'marre</h2>
  <h2>à l'Ô Dix Verres</h2>
  <p class="note">Scannez ce code pour accéder aux paroles.</p>
  <img src="data:image/png;base64,${URL_B64}" alt="QR Site">
  <div class="details">
    <div>${DOMAIN}</div>
  </div>
</body>
</html>
HTMLEOF

echo
echo "✓ Fichiers générés dans : $OUTPUT_DIR"
echo "  - url-qrcode.png    (image seule)"
echo "  - page-site.html    (page à imprimer — accès au site)"
echo
echo "=== Prêt pour Kismar ! ==="
