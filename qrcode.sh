#!/bin/bash
#
# qrcode.sh — À lancer après un changement de domaine dans _config.yml.
#
# Lit la clé domaine de _config.yml, puis :
#   - régénère le fichier CNAME ;
#   - régénère le QR code https://<domaine> dans _includes/qrcode.svg,
#     repris par les pages /affiche/ et /flyers/ du site.
# Les deux fichiers sont à commiter.
#
# Usage : ./qrcode.sh

set -euo pipefail

cd "$(dirname "$0")"

# --- 1. Vérifier les dépendances ---
for cmd in qrencode ruby; do
  if ! command -v "$cmd" &> /dev/null; then
    echo "❌ '$cmd' n'est pas installé."
    exit 1
  fi
done

# --- 2. Lire le domaine dans _config.yml ---
DOMAIN=$(ruby -ryaml -e 'puts YAML.safe_load(File.read("_config.yml"))["domaine"].to_s')

if [[ ! "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]+$ ]]; then
  echo "❌ _config.yml doit définir domaine (ex. ines.kismar.net), sans https:// ni /."
  exit 1
fi
URL="https://${DOMAIN}"

# --- 3. Régénérer CNAME ---
printf '%s' "$DOMAIN" > CNAME

# --- 4. Régénérer le QR code ---
# On garde l'élément <svg> seul, pour l'insérer dans les pages : sans
# déclaration XML ni dimensions fixes (la taille vient du CSS), sans id
# (il est répété plusieurs fois sur la planche de flyers), avec un nom accessible.
qrencode -t SVG --svg-path -o - "$URL" \
  | sed -e '/^<?xml/d' -e '/^<!--/d' \
        -e "s|<svg [^>]*viewBox=\"\([^\"]*\)\"[^>]*>|<svg class=\"qrcode\" viewBox=\"\1\" role=\"img\" aria-label=\"QR code vers ${URL}\" shape-rendering=\"crispEdges\" xmlns=\"http://www.w3.org/2000/svg\">|" \
        -e 's|<g id="QRcode">|<g>|' \
  > _includes/qrcode.svg

echo "✓ CNAME et _includes/qrcode.svg régénérés pour ${URL}"
git status --short CNAME _includes/qrcode.svg 2> /dev/null | grep -q . \
  && echo "  Pense à les commiter." \
  || echo "  Aucun changement par rapport au dernier commit."
