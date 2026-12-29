#!/bin/sh

set -eu

[ -z "${IPKG_INSTROOT:-}" ] || exit 0

theme=/luci-static/ridge

if [ "$(uci -q get luci.themes.Ridge || true)" != "$theme" ]; then
	uci set "luci.themes.Ridge=$theme"
	uci commit luci
fi
