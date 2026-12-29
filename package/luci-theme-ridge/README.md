# Ridge for LuCI

Ridge is a light dashboard theme for the Arcadyan AW1000. It uses a collapsible LuCI sidebar with outline icons, blue controls and a local copy of Inter. It uses the installed LuCI Bootstrap theme for shared controls and sign-in behavior.

## Compatibility

- **Target:** stock OpenWrt 25.12 with APK and the matching `luci-base` and `luci-theme-bootstrap` packages ([25.12 release announcement](https://lists.openwrt.org/pipermail/openwrt-announce/2026-March/000081.html)).
- **Candidate:** [NoobWrt AW1000](https://github.com/nooblk-98/noobwrt-arcadyan-aw1k/releases) based on OpenWrt 25.12.5 with APK, pending device verification. The exact firmware and LuCI versions will be recorded here once verified.
- **Not supported:** stock OpenWrt 24.10 (opkg, no APK) and untested forks. The APK instructions below do not apply to those systems.

## Install the bundled prebuilt APK

The repository bundles a prebuilt, unsigned APK: [dist/luci-theme-ridge-1.0.0-r5.apk](dist/luci-theme-ridge-1.0.0-r5.apk). Its SHA-256 checksum is:

```text
6cdd7caa48ff4e68e61096fb29a09b0d3ff8db64aa1c04d9c507a8cfbf3fd7d5  dist/luci-theme-ridge-1.0.0-r5.apk
```

Download the linked APK and run the copy command from your download directory. Use your router's address in place of `192.168.1.1`.

```sh
scp -O luci-theme-ridge-1.0.0-r5.apk root@192.168.1.1:/tmp/
```

On the router, install the unsigned local package.

```sh
apk add --allow-untrusted /tmp/luci-theme-ridge-1.0.0-r5.apk
```

In LuCI, go to **System → System → Language and Style**, choose **Ridge** under **Design**, then **Save & Apply**.

## Switch back or recover

To switch back from LuCI, select **NoobWrt** or **Bootstrap** in the same **Design** menu and **Save & Apply**. To switch back from SSH, first list the themes registered on the system:

```sh
uci -q show luci.themes
```

Pick an installed theme from the output, then set and commit it (Bootstrap shown as an example):

```sh
uci set luci.main.mediaurlbase=/luci-static/bootstrap
uci commit luci
```

Refresh LuCI after switching. To remove the theme, run `apk del luci-theme-ridge` on the router. Since r5, the removal only switches away from Ridge to NoobWrt or Bootstrap when that theme's template and stylesheet files are actually present on the system; if neither is installed, it reports that no fallback was found and leaves the selection untouched. Use the SSH steps above to pick an installed theme in that case.

A firmware upgrade can preserve `/etc/config/luci` while omitting the separately installed Ridge APK, leaving LuCI pointed at a theme whose files are gone. Before upgrading, select a theme installed on the router that will also be present in the destination firmware, or include Ridge in that firmware.

## Build from source

Use the OpenWrt build path to produce the release APK. From the root of an OpenWrt 25.12 or compatible NoobWrt build tree with the LuCI feed installed, run the following. The package `Makefile` uses the theme files in `root/` and the registration scripts in `packaging/`.

```sh
git clone https://github.com/joelmacklow/AW1000-Theme-Ridge.git package/luci-theme-ridge
make menuconfig
```

Under **LuCI → Themes**, select `luci-theme-ridge` as `y` to include it in a firmware build or `m` to build a standalone APK. With a prepared toolchain, run `make package/luci-theme-ridge/compile V=s` to build the package only. The APK is written under `bin/packages/`. The package installs the registration script as `/etc/uci-defaults/90_luci-theme-ridge`, which registers Ridge for first boot.

To include Ridge with OpenWrt Image Builder, use the APK produced by the OpenWrt build path. Place it in Image Builder's `packages/` directory and add `luci-theme-ridge` to the image's `PACKAGES` list. The first-boot defaults file registers the theme when the image boots.

For a local install on a running system, you can build an unsigned APK on a host. Run `./packaging/build-apk.sh /path/to/staging_dir/host/bin/apk` with the host APK tool from the OpenWrt 25.12 SDK or Image Builder. The package is written to `dist/`. Its install and upgrade hooks run the shared `packaging/register-theme.sh` when the APK is installed on the running system.

## License

Ridge's theme and packaging source is licensed under [Apache 2.0](LICENSE). The LuCI templates are adapted from Bootstrap at commit `128a781` and include the [LuCI attribution notice](root/usr/share/licenses/luci-theme-ridge/NOTICE).

Inter 4.1 is distributed under the [SIL Open Font License 1.1](root/www/luci-static/ridge/OFL.txt). The sidebar sprite uses Lucide 0.468.0 and includes the [Lucide ISC and Feather MIT notices](root/usr/share/licenses/luci-theme-ridge/LUCIDE-LICENSE).
