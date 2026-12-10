# Agent instructions

## Git: frequent commits and pushes

- Commit often: as soon as a coherent, working change is finished, make a commit. Do not pile up large batches of changes into a single commit.
- Push regularly: after each commit (or at the very least at the end of each task), run `git push` to `origin main`.
- Keep commit messages short and explicit, describing what changed.
- Never commit secrets (API keys, passwords, tokens, `.env` files).
- Never force a push (`--force`) without an explicit request from the user.
