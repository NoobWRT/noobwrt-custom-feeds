#!/bin/bash
# Wrapper to sync luci-app-wrtbwmon using the generic sync-repo.sh

set -e


export SYNC_REPO_URL="https://github.com/mossdef-org/luci-app-adblock-fast.git"
# Upstream main only holds a README; the source is in per-release branches
export SYNC_BRANCH="1.2.5"
export SYNC_REMOTE_PATH="."
export SYNC_DEST_DIR="package/luci-app-adblock-fast"
export SYNC_COPY_SUBDIRS=true
export SYNC_CLEAN_DEST=true

# Call the generic sync script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bash "${SCRIPT_DIR}/sync-repo.sh"
