#!/usr/bin/env ruby
#
# Per-language sidebar tagline.
#
# Chirpy prints `site.tagline` as-is (sidebar subtitle; jekyll-seo-tag also
# appends it to the home page <title>), and Polyglot's `lang_vars` can only
# set a config key to the language code itself, not to a per-language value.
#
# Polyglot runs a full site build per language with `site.active_lang` set,
# so this hook swaps `tagline` for the active language on every pass.
# Values come from `tagline_i18n` in _config.yml; a language missing there
# keeps the plain `tagline` value.
#
# To go back to a single tagline, delete this file and `tagline_i18n`.

Jekyll::Hooks.register :site, :post_read do |site|
  taglines = site.config["tagline_i18n"]
  next unless taglines.is_a?(Hash)

  # Remember the configured default once; later passes overwrite `tagline`.
  site.config["tagline_default"] ||= site.config["tagline"]

  lang = site.respond_to?(:active_lang) ? site.active_lang : site.config["lang"]
  site.config["tagline"] = taglines[lang] || site.config["tagline_default"]
end
