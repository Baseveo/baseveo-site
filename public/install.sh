#!/bin/sh
# Installs the baseveo CLI on macOS and Linux:
#
#   curl -fsSL https://baseveo.com/install.sh | sh
#
# Downloads the binary of the latest release from GitHub, checks it against the release's
# SHA256SUMS, and puts it in ~/.local/bin, without sudo. Two variables change that:
#
#   BASEVEO_VERSION       version to install, such as v0.11.0
#   BASEVEO_INSTALL_DIR   folder to install it in
set -eu

releases=https://github.com/Baseveo/baseveo-cli/releases

fail() {
  echo "install.sh: $1" >&2
  exit 1
}

download() {
  curl --fail --silent --show-error --location --proto '=https' --tlsv1.2 --retry 3 "$@"
}

main() {
  command -v curl > /dev/null || fail "curl is required"

  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux) os=linux ;;
    *) fail "this script supports macOS and Linux; for another system, see https://baseveo.com/docs/" ;;
  esac
  case "$(uname -m)" in
    arm64 | aarch64) arch=arm64 ;;
    x86_64 | amd64) arch=amd64 ;;
    *) fail "no binary for the $(uname -m) architecture" ;;
  esac
  # A shell translated by Rosetta reports an Intel processor on an Apple one.
  if [ "$os" = darwin ] && [ "$(sysctl -n sysctl.proc_translated 2> /dev/null || true)" = 1 ]; then
    arch=arm64
  fi

  version=${BASEVEO_VERSION:-}
  if [ -z "$version" ]; then
    # GitHub redirects to the tag of the latest release.
    latest=$(download --head --output /dev/null --write-out '%{url_effective}' "$releases/latest") \
      || fail "cannot find the latest version"
    version=${latest##*/}
  fi
  # The version goes into a URL and file names.
  case "$version" in
    *[!0-9A-Za-z.-]*) fail "'$version' is not a version such as v0.11.0" ;;
    v[0-9]*.[0-9]*.[0-9]*) ;;
    *) fail "'$version' is not a version such as v0.11.0" ;;
  esac

  directory=${BASEVEO_INSTALL_DIR:-}
  if [ -z "$directory" ]; then
    [ -n "${HOME:-}" ] || fail "HOME is not set: choose a folder with BASEVEO_INSTALL_DIR"
    directory=$HOME/.local/bin
  fi

  name=baseveo_${version}_${os}_${arch}
  temporary=$(mktemp -d)
  trap 'rm -rf "$temporary"' EXIT
  trap 'exit 1' HUP INT TERM

  echo "Downloading baseveo $version for $os/$arch..."
  download --output "$temporary/$name" "$releases/download/$version/$name" \
    || fail "cannot download $name"
  download --output "$temporary/SHA256SUMS" "$releases/download/$version/SHA256SUMS" \
    || fail "cannot download SHA256SUMS"

  expected=$(awk -v name="$name" '$2 == name { print $1 }' "$temporary/SHA256SUMS")
  if command -v sha256sum > /dev/null; then
    actual=$(sha256sum < "$temporary/$name")
  elif command -v shasum > /dev/null; then
    actual=$(shasum -a 256 < "$temporary/$name")
  else
    fail "sha256sum or shasum is required to check the download"
  fi
  actual=${actual%% *}
  if [ -z "$expected" ] || [ "$actual" != "$expected" ]; then
    fail "$name does not match SHA256SUMS: nothing was installed"
  fi

  mkdir -p "$directory" || fail "cannot create $directory"
  # Copied next to its destination, then renamed: a running baseveo keeps its own file.
  chmod 755 "$temporary/$name"
  if ! cp "$temporary/$name" "$directory/.baseveo.$$" || ! mv -f "$directory/.baseveo.$$" "$directory/baseveo"; then
    rm -f "$directory/.baseveo.$$"
    fail "cannot write to $directory: choose another folder with BASEVEO_INSTALL_DIR"
  fi

  echo "Installed $("$directory/baseveo" --version) in $directory/baseveo"
  case ":${PATH:-}:" in
    *":$directory:"*)
      found=$(command -v baseveo || true)
      if [ "$found" != "$directory/baseveo" ]; then
        echo "Another baseveo comes first on your PATH: $found"
      fi
      ;;
    *)
      echo
      echo "$directory is not on your PATH. Add this line to your shell's profile (~/.zshrc, ~/.bashrc):"
      echo
      echo "  export PATH=\"$directory:\$PATH\""
      ;;
  esac
}

# On the last line, so that a download cut short runs nothing.
main
