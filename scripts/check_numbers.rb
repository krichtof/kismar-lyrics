#!/usr/bin/env ruby
# frozen_string_literal: true

# Contrôle la numérotation et les chanteurs des chansons de _songs/.
#
# Usage : ruby scripts/check_numbers.rb [dossier]   (par défaut : _songs/)
#
# Signale :
#   - les chansons sans numéro, ou avec un numéro invalide ;
#   - les numéros en double ;
#   - les valeurs invalides de `hidden` (true ou absent) et de
#     `print_columns` (1, 2 ou absent) ;
#   - tout `published: false` restant (à remplacer par `hidden: true`) ;
#   - les chansons sans chanteur (`singer`) ;
#   - tout `singer_name` restant (remplacé par la règle du dernier mot,
#     ou par `singer_sort` pour les exceptions) ;
#   - un même chanteur écrit de deux façons (casse ou accents différents),
#     ou avec des `singer_sort` différents d'une chanson à l'autre.
# Affiche ensuite le prochain numéro libre.
#
# Sort avec le code 1 s'il y a au moins une erreur.

require "yaml"

SONGS_DIR = ARGV[0] || File.expand_path("../_songs", __dir__)

def front_matter(path)
  lines = File.readlines(path, chomp: true)
  return nil unless lines.first&.start_with?("---")

  closing = lines[1..].index { |l| l.start_with?("---") }
  return nil unless closing

  YAML.safe_load(lines[1, closing].join("\n")) || {}
rescue Psych::Exception => e
  { "__yaml_error__" => e.message }
end

# Nom sans casse ni accents, pour repérer un même chanteur écrit de deux façons.
def normalize(text)
  text.unicode_normalize(:nfd).gsub(/\p{Mn}/, "").downcase.gsub(/\s+/, " ").strip
end

errors = []
numbers = Hash.new { |h, k| h[k] = [] }
singers = Hash.new { |h, k| h[k] = Hash.new { |hh, kk| hh[kk] = [] } }   # normalisé → orthographe → fichiers
singer_sorts = Hash.new { |h, k| h[k] = Hash.new { |hh, kk| hh[kk] = [] } } # chanteur → singer_sort → fichiers

files = Dir.glob(File.join(SONGS_DIR, "*.md")).sort
files.each do |path|
  name = File.basename(path)
  data = front_matter(path)

  if data.nil?
    errors << "#{name} : pas de front matter"
    next
  end
  if data.key?("__yaml_error__")
    errors << "#{name} : front matter illisible (#{data['__yaml_error__']})"
    next
  end

  number = data["number"]
  if number.nil?
    errors << "#{name} : pas de numéro"
  elsif !number.is_a?(Integer) || number < 1
    errors << "#{name} : numéro invalide (#{number.inspect}), entier positif attendu"
  else
    numbers[number] << name
  end

  if data.key?("hidden") && data["hidden"] != true
    errors << "#{name} : hidden invalide (#{data['hidden'].inspect}), true ou absent attendu"
  end

  if data.key?("print_columns") && ![1, 2].include?(data["print_columns"])
    errors << "#{name} : print_columns invalide (#{data['print_columns'].inspect}), 1, 2 ou absent attendu"
  end

  if data["published"] == false
    errors << "#{name} : published: false restant, à remplacer par hidden: true"
  end

  singer = data["singer"].to_s.strip
  if singer.empty?
    errors << "#{name} : pas de chanteur (singer)"
  else
    singers[normalize(singer)][singer] << name
    singer_sorts[singer][data["singer_sort"].to_s.strip] << name
  end

  if data.key?("singer_name")
    errors << "#{name} : singer_name n'est plus utilisé (le tri se fait sur le dernier mot " \
              "de singer ; utiliser singer_sort seulement pour une exception)"
  end
end

singers.each_value do |spellings|
  next if spellings.size < 2

  detail = spellings.map { |spelling, names| "« #{spelling} » (#{names.join(', ')})" }.join(" / ")
  errors << "même chanteur écrit de plusieurs façons : #{detail}"
end

singer_sorts.each do |singer, sorts|
  next if sorts.size < 2

  detail = sorts.map { |sort, names| "#{sort.empty? ? '(aucun)' : "« #{sort} »"} (#{names.join(', ')})" }.join(" / ")
  errors << "« #{singer} » a des singer_sort différents : #{detail}"
end

numbers.sort.each do |number, names|
  next if names.size < 2

  errors << "numéro #{number} en double : #{names.join(', ')}"
end

hidden_count = files.count { |f| (front_matter(f) || {})["hidden"] == true }
puts "#{files.size} chansons, dont #{hidden_count} masquées."

if errors.empty?
  puts "Aucune erreur."
else
  puts "#{errors.size} erreur(s) :"
  errors.each { |e| puts "  - #{e}" }
end

next_number = (numbers.keys.max || 0) + 1
puts "Prochain numéro libre : #{next_number}"

exit(errors.empty? ? 0 : 1)
