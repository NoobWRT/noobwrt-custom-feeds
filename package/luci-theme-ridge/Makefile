# SPDX-License-Identifier: Apache-2.0

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-ridge
PKG_VERSION:=1.0.0
PKG_RELEASE:=5
PKG_LICENSE:=Apache-2.0 AND OFL-1.1 AND ISC AND MIT
PKG_LICENSE_FILES:=LICENSE root/www/luci-static/ridge/OFL.txt \
	root/usr/share/licenses/luci-theme-ridge/NOTICE \
	root/usr/share/licenses/luci-theme-ridge/LUCIDE-LICENSE

include $(INCLUDE_DIR)/package.mk

define Package/luci-theme-ridge
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=4. Themes
  TITLE:=Ridge dashboard theme for LuCI
  DEPENDS:=+luci-base +luci-theme-bootstrap
  PKGARCH:=all
endef

define Build/Configure
endef

define Build/Compile
endef

define Package/luci-theme-ridge/install
	$(CP) ./root/. $(1)/
	$(INSTALL_DIR) $(1)/etc/uci-defaults
	$(INSTALL_BIN) ./packaging/register-theme.sh $(1)/etc/uci-defaults/90_luci-theme-ridge
	$(INSTALL_DATA) ./LICENSE $(1)/usr/share/licenses/$(PKG_NAME)/LICENSE
endef

define Package/luci-theme-ridge/postrm
$(file <./packaging/unregister-theme.sh)
endef

$(eval $(call BuildPackage,luci-theme-ridge))
