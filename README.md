<div align="center">
  <img src="./images/logo.png" width="360" alt="openwrt logo" />

**Custom OpenWrt package feed with extra packages missing from official repositories**

[![CI/CD](https://img.shields.io/github/actions/workflow/status/nooblk-98/noobwrt-custom-feeds/sync-packages.yml?branch=main)](https://github.com/nooblk-98/noobwrt-custom-feeds/actions/workflows/sync-packages.yml)
[![License: AGPL](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](http://www.gnu.org/licenses/agpl-3.0)
[![Last Commit](https://img.shields.io/github/last-commit/nooblk-98/noobwrt-custom-feeds)](https://github.com/nooblk-98/noobwrt-custom-feeds/commits/main)
[![Contributions Welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)](https://github.com/nooblk-98/noobwrt-custom-feeds/blob/main/CONTRIBUTING.md)


</div>

---


# Noobwrt custom Packages

All packages are automatically synchronized with their original repositories **every day** and kept up-to-date with the latest changes and security updates.

## Quick Start

Add this line to your OpenWrt SDK's `feeds.conf.default` file:

```bash
src-git noobwrt https://github.com/nooblk-98/noobwrt-custom-feeds.git;main
```
or run
```bash
echo "src-git noobwrt https://github.com/nooblk-98/noobwrt-custom-feeds.git;main" >> feeds.conf.default

```

Add Prebuild feed to your Firmware `run in terminal`

```bash
feed_line="src/gz snooblk https://feeds.itsnooblk.com/releases/24.10.5/packages/aarch64_cortex-a53/noobwrt"; grep -qxF "$feed_line" /etc/opkg/distfeeds.conf || echo "$feed_line" >> /etc/opkg/distfeeds.conf

```
and
```bash
opkg update

```


## Packages Included


| packages |      |    |    |
| :-------- | :------- | :--------  |:-------- |
| `luci-app-passwall` | `luci-app-modemdata` | `luci-app-qmodem` | `luci-app-bandix` |
| `luci-app-adguardhome` | `luci-app-wrtbwmon` | `luci-proto-amneziawg` | `passwall-packages` |
| `luci-app-internet-detector` | `luci-theme-alpha` | `luci-app-alpha-config` | `luci-app-aw1k-led` |
| `luci-app-ipinfo` | `luci-app-netstat` | `luci-app-tailscale` | `luci-app-tinyfilemanager` |
| `luci-theme-carbonpx` | `luci-theme-argon` | `luci-app-argon-config` | `luci-theme-peditx` |
| `luci-app-sms-tool-js` | `luci-app-cpu-status-mini` | `luci-app-cpu-status` | `luci-app-diskman` |
| `luci-app-passwall2` | `luci-app-qbittorrent` | `luci-app-3ginfo-lite` | `luci-app-clash` |
| `luci-app-alwaysonline` | `luci-app-netspeedtest` | `luci-app-mini-diskmanager` | `luci-app-eqosplus` |
| `luci-theme-noobwrt` | `luci-app-cpufreq` | `luci-app-ramfree` | `openwrt-bandix` |
| `autocore` | `dns2tcp` | `luci-app-homeproxy` | `luci-app-arwi-dashboard` |
| `luci-app-guest-wifi` | `luci-app-oaf` | `auto-pci-cell` | `luci-theme-ridge` |






### Automatic PCI cell locking

[`auto-pci-cell`](https://github.com/Perz3us/PCI-Cell-Lock) keeps a supported Quectel modem on a prioritized list of 4G cells. It is synchronized automatically from upstream and installs disabled by default. It requires a working `ubus at` daemon on the router; enable it under **Services → Auto Pci Cell** only after configuring the cell list.

## Contribute Your Packages

Do you have a favorite custom package? We'd love to have it here! Feel free to submit a pull request and add your custom packages to this repository.

## Arcadyan AW1000 5G Openwrt Project

You Can see the project via : [AW1000](https://github.com/nooblk-98/noobwrt-arcadyan-aw1k)
