# Sharing & distribution guide

Personal installs are covered in the [README](README.md) — Option A (craft skills
only) or Option B (full system). This file covers getting the skills to
**other people**.

Reminder: `klik-anim` works alone (`klik-cam` extends it with camera craft);
`klik-remotion-method` always needs both installed beside it.

**Tell recipients about the prerequisite too.** Both skills defer to Remotion's
official agent skills (`remotion-docs`, `remotion-create`, …) for current API
truth — klik-anim §B0. Anyone installing these should run `npx remotion skills add`
first if they don't already have them. See the README's Prerequisite section.

---

## 1. Repo access (default for the team)

Give teammates access to this private repo. They follow the README install
(prerequisite first, then Option A or B).
Updates: `git pull` → re-copy → restart session.

Best choice when they'll be pulling your ongoing edits — they re-run the same
two commands and restart. Push your commits before telling them to pull.

## 2. Commit into a project repo (shared codebase)

Everyone who clones the project gets the skills automatically — no install
step, versioned with the project.

```bash
# from the project repo root
mkdir -p .claude/skills
cp -R /path/to/this-repo/klik-anim /path/to/this-repo/klik-cam .claude/skills/
cp -R /path/to/this-repo/klik-remotion-method .claude/skills/   # if the project uses the method
git add .claude/skills && git commit -m "Add Klik motion-graphics skills" && git push
```

Skills in `<repo>/.claude/skills/` load by default for anyone working in that repo.

## 3. Send the files (people without repo access)

From [dist/](dist/):

- **Claude Code users** → send the `.zip`(s); they run
  `unzip <skill>.zip -d ~/.claude/skills/` and restart.
- **Cowork users** → send the `.skill` file(s); they drag each into chat →
  **Save skill**.

Full-system users need **both** files.

## 4. Plugin + marketplace (later)

For studio-wide distribution with automatic updates, bundle the skills in a
**plugin** hosted on a **marketplace** (`/plugins` in Claude Code). Worth the
setup only once this is a locked shared standard.

---

## Publishing an update (maintainers)

1. Edit the skill folders (source of truth — never `dist/`).
2. `./scripts/package.sh` → commit source + `dist/` → push.
3. Consumers re-sync per their install path above.

## Notes

- No enable flag or settings entry needed — `~/.claude/skills/` and
  `.claude/skills/` load by default.
- Same-name skill in multiple scopes: managed > personal > project.
- `SKILL.md` frontmatter (`name`, `description`) drives the `/command` and
  auto-invocation — keep it intact.
