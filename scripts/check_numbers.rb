#!/usr/bin/env ruby
# frozen_string_literal: true

# Contrôle la numérotation des chansons de _songs/.
#
# Usage : ruby scripts/check_numbers.rb [dossier]   (par défaut : _songs/)
#
# Signale :
#   - les chansons sans numéro, ou avec un numéro invalide ;
#   - les numéros en double ;
#   - les valeurs invalides de `hidden` (true ou absent) et de
#     `print_columns` (1, 2 ou absent) ;
#   - tout `published: false` restant (à remplacer par `hidden: true`).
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

errors = []
numbers = Hash.new { |h, k| h[k] = [] }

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
