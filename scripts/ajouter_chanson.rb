#!/usr/bin/env ruby
# frozen_string_literal: true

# Ajoute une chanson dans _songs/ à partir des paroles de LRCLIB (https://lrclib.net),
# une base de paroles ouverte, avec une API publique, sans clé ni compte.
#
# Usage :
#   ruby scripts/ajouter_chanson.rb "Titre" "Artiste" [options]
#
# Options :
#   --choix N        prendre la version N quand LRCLIB en propose plusieurs
#   --interprete X   nom à écrire dans singer (par défaut : l'orthographe déjà
#                    utilisée sur le site, sinon celle de LRCLIB)
#   --lang en|fr     forcer la langue (par défaut : devinée d'après les paroles)
#   --essai          afficher le fichier sans l'écrire
#
# Le titre est écrit tel qu'il est tapé. Le numéro est le prochain numéro libre.
# Le texte est nettoyé selon les règles du site :
#   - apostrophes droites, pas d'espaces parasites, une ligne vide entre les strophes ;
#   - pas de ponctuation en fin de vers (sauf « ! » et « ? ») ;
#   - une majuscule en début de vers ;
#   - en français, une espace fine insécable avant ? ! ; : et à l'intérieur des « » ;
#   - deux espaces au bout de chaque vers (saut de ligne en Markdown).
#
# Le script ne commite rien. Il signale ce qu'il faut relire : les vers qui
# commencent par « A » (faut-il « À » ?), les annotations entre crochets, etc.
# Reste à faire à la main : relire, remplir `origine` si c'est une reprise ou
# une adaptation, lancer check_numbers.rb, imprimer.

require "json"
require "net/http"
require "uri"
require "yaml"

SONGS_DIR = File.expand_path("../_songs", __dir__)
API = "https://lrclib.net/api/search"
# LRCLIB demande le nom de l'application, sa version et un lien vers le projet.
USER_AGENT = "kismar-lyrics v1.0 (https://github.com/krichtof/kismar-lyrics)"
NNBSP = "\u202F" # espace fine insécable

def usage(message = nil)
  warn message if message
  warn 'Usage : ruby scripts/ajouter_chanson.rb "Titre" "Artiste" [--choix N] [--interprete X] [--lang en|fr] [--essai]'
  exit 2
end

# --- Arguments ---------------------------------------------------------------

options = { essai: false }
positional = []
args = ARGV.dup
until args.empty?
  arg = args.shift
  case arg
  when "--essai" then options[:essai] = true
  when "--choix" then options[:choix] = Integer(args.shift || usage("--choix attend un numéro"), exception: false) || usage("--choix attend un numéro")
  when "--interprete" then options[:interprete] = args.shift || usage("--interprete attend un nom")
  when "--lang"
    options[:lang] = args.shift
    usage("--lang attend en ou fr") unless %w[en fr].include?(options[:lang])
  when "-h", "--help" then usage
  when /\A--/ then usage("Option inconnue : #{arg}")
  else positional << arg
  end
end
usage unless positional.size == 2
title_arg, artist_arg = positional.map(&:strip)
usage("Le titre et l'artiste ne peuvent pas être vides.") if title_arg.empty? || artist_arg.empty?

# --- Outils --------------------------------------------------------------------

def normalize(text)
  text.to_s.unicode_normalize(:nfd).gsub(/\p{Mn}/, "").downcase.gsub(/[^a-z0-9]+/, " ").strip
end

def slug(text)
  text.unicode_normalize(:nfd).gsub(/\p{Mn}/, "")
      .gsub("œ", "oe").gsub("Œ", "oe").gsub("æ", "ae").gsub("Æ", "ae")
      .downcase.gsub(/[^a-z0-9]+/, "-").gsub(/\A-|-\z/, "")
end

def front_matter(path)
  lines = File.readlines(path, chomp: true)
  return {} unless lines.first&.start_with?("---")

  closing = lines[1..].index { |l| l.start_with?("---") }
  return {} unless closing

  YAML.safe_load(lines[1, closing].join("\n")) || {}
rescue Psych::Exception
  {}
end

# Une valeur YAML sur une ligne : sans guillemets si possible, entre guillemets sinon.
def yaml_value(value)
  plain = YAML.safe_load("v: #{value}")["v"] rescue nil
  return value if plain == value

  "\"#{value.gsub('\\', '\\\\\\\\').gsub('"', '\\"')}\""
end

def fetch(params)
  uri = URI(API)
  uri.query = URI.encode_www_form(params)
  request = Net::HTTP::Get.new(uri, "User-Agent" => USER_AGENT, "Accept" => "application/json")
  response = Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 10, read_timeout: 20) do |http|
    http.request(request)
  end
  if response.code == "429"
    wait = response["Retry-After"]
    warn "LRCLIB limite le nombre de requêtes : réessaie dans #{wait ? "#{wait} secondes" : 'quelques minutes'}."
    exit 1
  end
  unless response.is_a?(Net::HTTPSuccess)
    warn "LRCLIB a répondu #{response.code} : #{response.body.to_s[0, 200]}"
    exit 1
  end
  JSON.parse(response.body)
rescue SocketError, Net::OpenTimeout, Net::ReadTimeout, Errno::ECONNREFUSED, OpenSSL::SSL::SSLError => e
  warn "Impossible de joindre LRCLIB : #{e.message}"
  exit 1
end

# --- Les chansons déjà sur le site --------------------------------------------

songs = Dir.glob(File.join(SONGS_DIR, "*.md")).map { |path| [path, front_matter(path)] }
numbers = songs.map { |_, data| data["number"] }.grep(Integer)
next_number = (numbers.max || 0) + 1

# --- Recherche sur LRCLIB -------------------------------------------------------

results = fetch(track_name: title_arg, artist_name: artist_arg)
if results.empty?
  sleep 0.5 # LRCLIB demande une courte pause entre deux requêtes
  results = fetch(q: "#{title_arg} #{artist_arg}")
end
results = results.select { |r| !r["instrumental"] && !r["plainLyrics"].to_s.strip.empty? }

if results.empty?
  warn "LRCLIB n'a pas trouvé « #{title_arg} » de #{artist_arg} (avec paroles)."
  warn "Vérifie l'orthographe, ou colle les paroles à la main."
  exit 1
end

# Plusieurs enregistrements ont souvent les mêmes paroles : on ne garde qu'une version de chaque texte.
versions = results.uniq { |r| normalize(r["plainLyrics"]) }
# La plus complète d'abord : les versions courtes sont souvent des extraits.
versions = versions.sort_by { |r| -r["plainLyrics"].lines.count { |l| !l.strip.empty? } }

chosen =
  if versions.size == 1
    versions.first
  else
    puts "LRCLIB propose #{versions.size} versions différentes des paroles :"
    versions.each_with_index do |r, i|
      lines = r["plainLyrics"].lines.map(&:strip).reject(&:empty?)
      album = r["albumName"].to_s.empty? ? "" : ", album « #{r['albumName']} »"
      puts "  #{i + 1}. « #{r['trackName']} », #{r['artistName']}#{album} : #{lines.size} vers, commence par « #{lines.first} »"
    end
    index = options[:choix]
    if index.nil? && $stdin.tty?
      print "Laquelle ? (1-#{versions.size}, rien pour annuler) "
      answer = $stdin.gets.to_s.strip
      exit 0 if answer.empty?
      index = Integer(answer, exception: false)
    end
    if index.nil?
      warn "Relance avec --choix N pour choisir."
      exit 2
    end
    usage("--choix doit être entre 1 et #{versions.size}") unless index.between?(1, versions.size)
    versions[index - 1]
  end

# --- Titre, interprète, langue -------------------------------------------------

title = title_arg.sub(/\A\p{Ll}/, &:upcase).gsub("’", "'")

lrclib_artist = chosen["artistName"].to_s.strip
known = songs.map { |_, data| [data["singer"].to_s.strip, data["singer_sort"]] }.reject { |s, _| s.empty? }.uniq
match = known.find { |s, _| normalize(s) == normalize(options[:interprete] || lrclib_artist) } ||
        known.find { |s, _| normalize(s) == normalize(artist_arg) }
singer, singer_sort =
  if options[:interprete] then [options[:interprete], match && normalize(match[0]) == normalize(options[:interprete]) ? match[1] : nil]
  elsif match then match
  else [lrclib_artist.empty? ? artist_arg : lrclib_artist, nil]
  end

lyrics = chosen["plainLyrics"]

EN_WORDS = %w[the you and i to me my is it's your that in of love oh don't can't we are be].freeze
FR_WORDS = %w[le la les de et je tu que est des un une il elle pas on qui dans pour mon ton].freeze
words = lyrics.downcase.scan(/[\p{L}']+/)
lang = options[:lang] || (words.count { |w| EN_WORDS.include?(w) } > words.count { |w| FR_WORDS.include?(w) } * 1.5 ? "en" : "fr")

# Doublons : même titre et même interprète, ou même nom de fichier.
filename = "#{slug(title)}.md"
path = File.join(SONGS_DIR, filename)
duplicate = songs.find { |_, d| normalize(d["title"]) == normalize(title) && normalize(d["singer"]) == normalize(singer) }
if duplicate
  warn "Cette chanson est déjà sur le site : #{File.basename(duplicate[0])} (n° #{duplicate[1]['number']})."
  exit 1
end
if File.exist?(path)
  warn "Le fichier _songs/#{filename} existe déjà (une autre chanson du même titre ?)."
  warn "Choisis un autre titre, ou crée le fichier à la main."
  exit 1
end

# --- Nettoyage des paroles ------------------------------------------------------

text = lyrics.gsub("\r", "").gsub(/[’‘]/, "'").gsub("…", "...")
lines = text.split("\n").map do |line|
  line = line.strip.gsub(/[ \t]+/, " ")
  next "" if line.empty?

  line = line.sub(/\s*(?:\.\.\.|[.,;:])+\z/, "")         # pas de ponctuation en fin de vers, sauf ! et ?
  line = line.sub(/\A(\P{L}*)(\p{Ll})/) { "#{$1}#{$2.upcase}" } # majuscule en début de vers
  if lang == "fr"
    line = line.gsub(/[ \u00A0\u202F]*([?!;:]+)/) { "#{NNBSP}#{$1}" }
               .gsub(/«[ \u00A0\u202F]*/, "«#{NNBSP}").gsub(/[ \u00A0\u202F]*»/, "#{NNBSP}»")
  else
    line = line.gsub(/[ \u00A0\u202F]+([?!])/, '\1')
  end
  line
end

stanzas = lines.join("\n").strip.split(/\n{2,}/).map { |s| s.split("\n") }
body = stanzas.map { |verses| verses.map { |v| "#{v}  " }.join("\n") }.join("\n\n")

# --- Ce qu'il faut relire -------------------------------------------------------

checks = []
stanzas.flatten.each do |verse|
  checks << "« #{verse} » : faut-il « À » au lieu de « A » ?" if verse.match?(/\AA /) && lang == "fr"
  checks << "« #{verse} » : faut-il « É » ?" if verse.match?(/\AE(t(re|ais|ait|é)|cout|lev|vid|té)/)
  checks << "« #{verse} » : annotation à garder, réécrire ou retirer ?" if verse.match?(/[\[\]{}]|\b(x ?\d|\d ?x|bis|refrain|chorus|verse)\b/i)
end
singer_known = known.any? { |s, _| s == singer }
sort_word = singer_sort || singer.split.last

# --- Écriture -------------------------------------------------------------------

front = ["---", "layout: song", "title: #{yaml_value(title)}", "number: #{next_number}", "singer: #{yaml_value(singer)}"]
front << "singer_sort: #{yaml_value(singer_sort)}" if singer_sort
front << "lang: en" if lang == "en"
front << "---"
content = "#{front.join("\n")}\n\n#{body}\n"

album = chosen["albumName"].to_s.empty? ? "" : " (album « #{chosen['albumName']} »)"
puts "Trouvé sur LRCLIB : « #{chosen['trackName']} », #{chosen['artistName']}#{album}."

if options[:essai]
  puts "Essai : rien n'est écrit. Voici le fichier _songs/#{filename} :"
  puts
  puts content
  puts
else
  File.write(path, content)
  puts "Créé : _songs/#{filename}"
end

puts "  n° #{next_number}, #{stanzas.size} strophes, #{stanzas.flatten.size} vers, langue : #{lang}" \
     "#{options[:lang] ? '' : ' (devinée, --lang pour forcer)'}"
puts "  Interprète : #{singer} " \
     "(#{singer_known ? 'déjà sur le site' : 'nouveau sur le site'}, classé à « #{sort_word} » sur la page Interprètes" \
     "#{singer_known || singer_sort ? '' : ' ; sinon, ajouter singer_sort'})"

if checks.any?
  puts "À relire :"
  checks.uniq.each { |c| puts "  - #{c}" }
end
puts "Reste à faire : relire les paroles, remplir `origine` si c'est une reprise ou une adaptation, " \
     "lancer ruby scripts/check_numbers.rb, imprimer."
