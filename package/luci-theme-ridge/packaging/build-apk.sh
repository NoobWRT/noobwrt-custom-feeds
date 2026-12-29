#!/bin/sh

set -eu

if [ "$#" -ne 1 ]; then
	printf 'Usage: %s /path/to/openwrt/staging_dir/host/bin/apk\n' "$0" >&2
	exit 2
fi

apk_tool="$(realpath "$1")"
project_dir="$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)"
package=luci-theme-ridge
version=1.0.0-r5

cd "$project_dir"
mkdir -p dist

stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
cp -R root "$stage/files"
install -Dm644 LICENSE "$stage/files/usr/share/licenses/$package/LICENSE"

if command -v unshare >/dev/null 2>&1 && unshare -Ur true 2>/dev/null; then
	set -- unshare -Ur "$apk_tool"
else
	set -- fakeroot "$apk_tool"
fi

"$@" mkpkg \
	--info "name:$package" \
	--info "version:$version" \
	--info 'arch:noarch' \
	--info 'license:Apache-2.0 AND OFL-1.1 AND ISC AND MIT' \
	--info 'description:Ridge dashboard theme for LuCI' \
	--info 'depends:luci-base luci-theme-bootstrap' \
	--script 'post-install:packaging/register-theme.sh' \
	--script 'post-upgrade:packaging/register-theme.sh' \
	--script 'post-deinstall:packaging/unregister-theme.sh' \
	--files "$stage/files" \
	--output "$stage/$package-$version.apk"

mv -- "$stage/$package-$version.apk" "dist/$package-$version.apk"
printf '%s\n' "dist/$package-$version.apk"
