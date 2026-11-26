#!/usr/bin/env ruby
#
# Rename the About tab's label to "Profile" / "프로필".
#
# The tab stays at /about/ (file: _tabs/about.html) because /profile/ is taken
# by the separate profile site. Chirpy looks tab labels up in its locale data
# by that key (`tabs.about`) for the sidebar, topbar, page heading and <title>,
# so this hook patches ONLY that one key in memory at build time, same approach
# as license-override-hook.rb: no locale file is copied, so every other
# translation keeps coming from the theme gem.
#
# Languages not listed here keep the theme's own label.
# To revert, delete this file.

TAB_LABELS = {
  "about" => {
    "ko-KR" => "프로필",
    "en" => "Profile"
  }
}

Jekyll::Hooks.register :site, :post_read do |site|
  locales = site.data["locales"]
  next unless locales.is_a?(Hash)

  TAB_LABELS.each do |tab, labels|
    labels.each do |lang, label|
      tabs = locales.dig(lang, "tabs")
      tabs[tab] = label if tabs.is_a?(Hash)
    end
  end
end
