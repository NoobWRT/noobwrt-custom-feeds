#!/bin/sh

set -eu

[ -z "${IPKG_INSTROOT:-}" ] || exit 0

themes=/usr/share/ucode/luci/template/themes
mediaurlbase="$(uci -q get luci.main.mediaurlbase || true)"

# A fallback candidate needs its ucode header and the main stylesheet from its
# own upstream media layout: NoobWrt serves css/cascade.css from a css/
# subdirectory, stock Bootstrap serves a flat cascade.css. A header without its
# own layout's stylesheet is a broken media path, not a theme.
usable_theme() {
	[ -f "$themes/$1/header.ut" ] || return 1
	[ -f "/www/luci-static/$1/$2" ]
}

if [ "$mediaurlbase" = /luci-static/ridge ]; then
	fallback=

	noobwrt="$(uci -q get luci.themes.NoobWrt || true)"
	dir=${noobwrt#/luci-static/}
	if [ -n "$dir" ] && [ "$dir" != "$noobwrt" ]; then
		case "$dir" in
			*[!A-Za-z0-9_-]*|ridge)
				# Reject ridge itself and every malformed value: ., .., path
				# separators, anything that is not a plain theme directory
				# name under /luci-static/.
				:
				;;
			*)
				if usable_theme "$dir" css/cascade.css; then
					fallback=$noobwrt
				fi
				;;
		esac
	fi

	if [ -z "$fallback" ] && usable_theme bootstrap cascade.css; then
		fallback=/luci-static/bootstrap
	fi

	if [ -n "$fallback" ]; then
		uci set luci.main.mediaurlbase="$fallback"
	else
		printf 'luci-theme-ridge: no installed fallback theme found, luci.main.mediaurlbase left unchanged.\n' >&2
		printf 'luci-theme-ridge: run "uci -q show luci.themes", then set luci.main.mediaurlbase to an installed theme and commit luci.\n' >&2
	fi
fi

uci -q delete luci.themes.Ridge || true
uci commit luci
