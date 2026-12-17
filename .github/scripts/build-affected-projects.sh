#!/usr/bin/env bash
# Typechecks, tests and builds the projects a pull request touches, and everything that depends on them.
#
# usage: build-affected-projects.sh <release-tool> <base-branch>
set -euo pipefail

release_tool=$1
base_branch=$2

affected=$($release_tool affected --base "$base_branch")

if [ -z "$affected" ]; then
  echo "No projects are affected, nothing to check"
  exit 0
fi

filters=()
while read -r name; do filters+=(--filter "$name"); done <<< "$affected"

# Run every script even when one fails, so each project still reports its tests and coverage.
failed=0
for script in typecheck test build; do
  pnpm "${filters[@]}" --if-present run "$script" || failed=1
done
exit $failed
