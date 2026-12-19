# Publishing Still Running

1. Update the version in all package manifests with `python3 scripts/bump-version.py X.Y.Z`. Use `py -3` in place of `python3` on Windows.
2. Add a `## vX.Y.Z` section at the top of [Release notes](RELEASE-NOTES.md), above the previous version.
3. Run `python3 scripts/bump-version.py --check` and smoke-test the changes. Commit the manifests and release notes, then get that commit onto `main`.
4. Create an annotated tag on the release commit and push that tag to GitHub. Substitute the actual version and commit SHA.

   ```sh
   git tag -a vX.Y.Z <release-commit> -m "Release vX.Y.Z"
   git push origin refs/tags/vX.Y.Z
   ```

5. On GitHub, open **Releases → Draft a new release**, choose the existing tag, and paste the matching section from `RELEASE-NOTES.md`. Review the draft and publish it when ready.

The manifests and release notes are already prepared for `0.2.0`. Run the version check and tag the commit you want to publish as `v0.2.0`.
