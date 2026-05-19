# Source control setup (Cursor + Git + GitHub)

## 1. Install Git for Windows

1. Download: https://git-scm.com/download/win
2. Run the installer (defaults are fine).
3. **Restart Cursor** so the terminal picks up `git`.

Verify in Cursor terminal (`Ctrl+``):

```powershell
git --version
```

## 2. Configure Git (one time)

```powershell
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

Use the same email as your GitHub account if you plan to push there.

## 3. Initialize this project

In the project folder:

```powershell
cd "c:\Users\azeem\cursor‑projects‑1\recipe-sharing-platform"
git init
git add .
git commit -m "Initial commit: CookShare recipe platform"
```

`.gitignore` already excludes `node_modules`, `.next`, and `.env*` (secrets stay local).

## 4. Use Source Control in Cursor

1. Open **Source Control**: `Ctrl+Shift+G` (or click the branch icon in the left sidebar).
2. If prompted, click **Initialize Repository** (same as `git init`).
3. **Stage** files: `+` next to each file, or **Stage All Changes**.
4. **Commit**: type a message in the box → click **Commit** (checkmark).
5. **Push**: after connecting a remote (step 5), use **Sync** / **Publish Branch**.

## 5. Connect GitHub

### Option A — Cursor / VS Code UI

1. Source Control panel → **Publish to GitHub** (or **Publish Branch**).
2. Sign in to GitHub when prompted.
3. Choose public or private repo.

### Option B — Manual

1. Create an empty repo on https://github.com/new (no README).
2. In terminal:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/recipe-sharing-platform.git
git branch -M main
git push -u origin main
```

Use **GitHub CLI** (`gh auth login`) or a **Personal Access Token** if Git asks for credentials.

## 6. Daily workflow

| Action | Cursor | Terminal |
|--------|--------|----------|
| See changes | Source Control `Ctrl+Shift+G` | `git status` |
| Stage | `+` on files | `git add .` |
| Commit | Message + Commit | `git commit -m "message"` |
| Push | Sync / Push | `git push` |
| Pull | Pull | `git pull` |

## 7. What not to commit

Never commit:

- `.env.local` (Supabase keys) — already in `.gitignore`
- `node_modules/` — ignored
- `.next/` — ignored

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `git` not recognized | Install Git, restart Cursor |
| Source Control empty | Run `git init` in project root |
| Push rejected | `git pull` first, then `git push` |
| Wrong account on GitHub | `git config --global user.email` + re-auth in Git Credential Manager |
