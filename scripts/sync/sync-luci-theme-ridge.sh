#!/bin/bash
set -e


export SYNC_REPO_URL="https://github.com/joelmacklow/AW1000-Theme-Ridge.git"
export SYNC_REMOTE_PATH="."
export SYNC_DEST_DIR="package/luci-theme-ridge"
export SYNC_COPY_SUBDIRS=true
export SYNC_CLEAN_DEST=true

# Call the generic sync script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bash "${SCRIPT_DIR}/sync-repo.sh"

# Upstream bundles a prebuilt .apk in dist/; the feed only carries source
rm -rf "${SYNC_DEST_DIR:?}/dist"
