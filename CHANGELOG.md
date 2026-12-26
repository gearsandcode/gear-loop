# Changelog

## [0.3.0](https://github.com/gearsandcode/gear-loop/compare/v0.2.0...v0.3.0) (2026-12-26)


### Added

* hand a pull request to a person after two failed repairs ([#92](https://github.com/gearsandcode/gear-loop/issues/92)) ([b486cec](https://github.com/gearsandcode/gear-loop/commit/b486cec4bd5ea0572296ca28a60d65ba250b9876))


### Fixed

* file issues from gear-spec without keyboard input ([#96](https://github.com/gearsandcode/gear-loop/issues/96)) ([f2dc3d9](https://github.com/gearsandcode/gear-loop/commit/f2dc3d945d9e62ab8c8421dd9b1fe7ded6885401))
* give the install command a role on the page ([#100](https://github.com/gearsandcode/gear-loop/issues/100)) ([c5cd75d](https://github.com/gearsandcode/gear-loop/commit/c5cd75d3c65a051546d605568348b3c13b489667))


### Documentation

* add a one-page site and a link preview image ([#97](https://github.com/gearsandcode/gear-loop/issues/97)) ([11eb046](https://github.com/gearsandcode/gear-loop/commit/11eb0464b345223a53a897ffaa6a08c560ec6d43))
* describe support for six coding agents ([#99](https://github.com/gearsandcode/gear-loop/issues/99)) ([1686570](https://github.com/gearsandcode/gear-loop/commit/1686570468350dccbdb040ec57a66dfc53a5c9e9))
* link the roadmap to the public board ([#83](https://github.com/gearsandcode/gear-loop/issues/83)) ([b6ac359](https://github.com/gearsandcode/gear-loop/commit/b6ac359f9cb7e4101d8076157e5d5b6c94d8e25f))
* make the opencode commands work in version 2 ([#95](https://github.com/gearsandcode/gear-loop/issues/95)) ([b006c53](https://github.com/gearsandcode/gear-loop/commit/b006c53b6b211a09e67f50a56fbf658cb4c9199c))
* say what permissions a repeated build needs ([#102](https://github.com/gearsandcode/gear-loop/issues/102)) ([095df7c](https://github.com/gearsandcode/gear-loop/commit/095df7c7740117d06a6318de0d01bde0a0abf8bb))

## [0.2.0](https://github.com/gearsandcode/gear-loop/compare/v0.1.0...v0.2.0) (2026-12-26)


### Added

* check the format of pull request titles ([#69](https://github.com/gearsandcode/gear-loop/issues/69)) ([5317bbc](https://github.com/gearsandcode/gear-loop/commit/5317bbcb90dcf1c32f0d9402856ac0f4c7ad945c))
* publish versions with release-please ([#74](https://github.com/gearsandcode/gear-loop/issues/74)) ([6ab6bc5](https://github.com/gearsandcode/gear-loop/commit/6ab6bc583c84236b1b2d436c89730e2c40a6b4d2))
* record architecture and package decisions ([#71](https://github.com/gearsandcode/gear-loop/issues/71)) ([b4ac9c7](https://github.com/gearsandcode/gear-loop/commit/b4ac9c7ebb674a2daa803824ba19ccccc8188a31))


### Fixed

* accept only decisions made before the pull request ([#77](https://github.com/gearsandcode/gear-loop/issues/77)) ([30f6eee](https://github.com/gearsandcode/gear-loop/commit/30f6eeef45e263473abc422aada8e8356ead74ea))


### Documentation

* add decision records and the release tool decision ([#70](https://github.com/gearsandcode/gear-loop/issues/70)) ([03ff20a](https://github.com/gearsandcode/gear-loop/commit/03ff20a9ea7fe212470d5d021a7dadafc6c3f268))

## [0.1.0](https://github.com/gearsandcode/gear-loop/releases/tag/v0.1.0) (2026-12-26)

### Added

- Add spec validation to gear-build before picking up issues
- Spec skill creates all loop labels and adds issues to project board
- Reviewer offers to file untracked should-fix findings as issues ([#2](https://github.com/gearsandcode/gear-loop/pull/2))
- File should-fix findings automatically in gear-review ([#14](https://github.com/gearsandcode/gear-loop/pull/14))

### Changed

- Rename finn-loop to gear-loop, replace Linear with GitHub Projects
- Use labels instead of project columns for issue lifecycle; add workarounds to SETUP.md
- Make the validator catch label mismatches ([#13](https://github.com/gearsandcode/gear-loop/pull/13))
- Say that gear-build puts loop-review on the issue ([#26](https://github.com/gearsandcode/gear-loop/pull/26))
- Act only on verdicts from a trusted account ([#35](https://github.com/gearsandcode/gear-loop/pull/35))
- Handle forks and outside contributors safely ([#38](https://github.com/gearsandcode/gear-loop/pull/38))
- Make the validator protect the core rules, and test it ([#43](https://github.com/gearsandcode/gear-loop/pull/43))
- Check for outside edits again after reading an issue ([#50](https://github.com/gearsandcode/gear-loop/pull/50))

### Fixed

- Review CI line reports workflow and required checks separately ([#1](https://github.com/gearsandcode/gear-loop/pull/1))
- Fix gear-build queue and claim commands ([#3](https://github.com/gearsandcode/gear-loop/pull/3))
- Fix GitHub project board commands in gear-spec and setup docs ([#12](https://github.com/gearsandcode/gear-loop/pull/12))
- Catch wrong labels the validator still misses ([#18](https://github.com/gearsandcode/gear-loop/pull/18))
- Finish filing findings after an interrupted gear-review pass ([#19](https://github.com/gearsandcode/gear-loop/pull/19))
- Keep requester lines and private session links out of GitHub text ([#21](https://github.com/gearsandcode/gear-loop/pull/21))
- Fix the label forms the validator still misjudges ([#23](https://github.com/gearsandcode/gear-loop/pull/23))
- Finish labeling a PR after an interrupted gear-review pass ([#24](https://github.com/gearsandcode/gear-loop/pull/24))
- Keep failed issues out of the build queue ([#40](https://github.com/gearsandcode/gear-loop/pull/40))
- Keep building when a pull request has no trusted verdict ([#49](https://github.com/gearsandcode/gear-loop/pull/49))

### Documentation

- Match label names in README.md and SETUP.md to the skills ([#9](https://github.com/gearsandcode/gear-loop/pull/9))
- List all eight labels in the README install prompts ([#17](https://github.com/gearsandcode/gear-loop/pull/17))
- Credit Finn-loop and remove its roadmap from the README ([#36](https://github.com/gearsandcode/gear-loop/pull/36))
- Make the README easier to start from ([#44](https://github.com/gearsandcode/gear-loop/pull/44))
- Use one set of label definitions and correct SETUP.md ([#46](https://github.com/gearsandcode/gear-loop/pull/46))
- Add .gitignore and a contributing guide ([#48](https://github.com/gearsandcode/gear-loop/pull/48))
- Add a gear-loop roadmap to the README ([#51](https://github.com/gearsandcode/gear-loop/pull/51))
- Make the README diagram readable on GitHub ([#52](https://github.com/gearsandcode/gear-loop/pull/52))
- Keep tokens out of the chat in the setup prompt ([#53](https://github.com/gearsandcode/gear-loop/pull/53))
- Say what to do with the files a project install adds ([#55](https://github.com/gearsandcode/gear-loop/pull/55))
- Correct how opencode users repeat a pass ([#57](https://github.com/gearsandcode/gear-loop/pull/57))
- Say where the install command gets the skills ([#59](https://github.com/gearsandcode/gear-loop/pull/59))
- Link the opencode permissions page for each version ([#62](https://github.com/gearsandcode/gear-loop/pull/62))
- Tell opencode users to keep one copy of the skills ([#63](https://github.com/gearsandcode/gear-loop/pull/63))
