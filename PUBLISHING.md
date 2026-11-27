# Publishing the `loremly` npm package

How to publish this package to npm, update it, and manage who owns it.

The package name is `loremly`. It is published from the **`loremly`** npm account, and a personal account is added as a second owner.

> This file is not included in the npm package: only `dist/`, `README.md`, `LICENSE` and `package.json` are uploaded.

---

## Contents

1. [Before the first publish](#1-before-the-first-publish) (includes the profile picture)
2. [Connect to GitHub](#2-connect-to-github)
3. [First publish, step by step](#3-first-publish-step-by-step)
4. [Publishing updates](#4-publishing-updates)
5. [Managing owners](#5-managing-owners)
6. [What can't be changed after publishing](#6-what-cant-be-changed-after-publishing)
7. [Troubleshooting](#7-troubleshooting)
8. [Useful commands](#8-useful-commands)

---

## 1. Before the first publish

### Which npm account to use

Publish with the **`loremly`** account, not a personal one, then add your personal account as a second owner.

- The package isn't tied to one person, so it survives people changing roles.
- npm shows it as "published by loremly", which looks official.
- Owners can be added, removed or changed at any time (see [Managing owners](#5-managing-owners)).

Your npm username doesn't need to match your GitHub or website account. The `"author": "Loremly"` field in `package.json` is only display text.

### Checklist

- [ ] You have the login for the **`loremly`** npm account (keep it in the team password manager)
- [ ] Two-factor authentication is on for that account (step 2 below)
- [ ] The license is right: MIT, copyright "Loremly" (see `LICENSE`)
- [ ] Optional: the code is on GitHub and `package.json` links to it, so npm shows the source (see [Connect to GitHub](#2-connect-to-github))
- [ ] Optional: rate limiting on `/api/v1/photo` on loremly.com. `fetchPhoto()` and `npx loremly photo` download from it, and photos without a seed are not cached.
- [ ] Node.js 20 or newer: `node -v`
- [ ] Optional: a profile picture for the `loremly` account (see below)

### Profile picture

npm takes profile pictures from **Gravatar**, using the email address on the npm account. You can't upload one on npmjs.com itself.

1. Use `../loremly/brand-kit/files/loremly-avatar-1024.png`: a full square with no transparency that also looks right when cropped to a circle. It is regenerated with `npm run brand` in the website folder.
2. Sign in or sign up at <https://gravatar.com> with the **same email address as the `loremly` npm account**.
3. Upload the image, crop it to the whole square, and set the rating to **G**.
4. Check it at <https://www.npmjs.com/~loremly>. npm caches avatars, so the new picture can take a few hours to appear.

The same file works for the GitHub organization and social profiles.

---

## 2. Connect to GitHub

Optional, but recommended before the first publish: npm then links to the source code and the issue tracker. The steps use SSH, so your SSH key must be added to a GitHub account that can write to the repo. Test with `ssh -T git@github.com`.

Replace `<owner>` below with the GitHub username or organization that owns the repo.

### Step 1: Create an empty repo on GitHub

1. Go to <https://github.com/new>. To have the repo under a Loremly organization, pick it in the **Owner** menu.
2. Name it **`loremly-npm`** and set it to **Public**, so npm users can see the source.
3. **Don't** tick "Add a README", ".gitignore" or "license". The folder already has them.
4. Click **Create repository** and copy the **SSH** URL: `git@github.com:<owner>/loremly-npm.git`

### Step 2: Turn the folder into a git repo

```bash
cd ~/Documents/lrm/loremly-npm
git init -b main
git add .
git status          # check: no node_modules/, dist/ or .tgz files
git commit -m "Initial release of the loremly npm package"
```

`.gitignore` already leaves out `node_modules/`, `dist/` and `*.tgz`.

### Step 3: Connect and push

```bash
git remote add origin git@github.com:<owner>/loremly-npm.git
git push -u origin main
```

### Step 4: Link the repo from npm

Add this to `package.json`, after `"homepage"`:

```json
"repository": {
  "type": "git",
  "url": "git+https://github.com/<owner>/loremly-npm.git"
},
"bugs": "https://github.com/<owner>/loremly-npm/issues",
```

Then commit and push:

```bash
git commit -am "Add repository link"
git push
```

If the package is already published, the link appears on npm with the next version (`npm version patch`, then `npm publish`).

### The website repo (optional)

The website folder (`../loremly`) is a git repo, but it has only the starter commit and isn't connected to GitHub yet. Same steps, with a repo named `loremly`:

```bash
cd ~/Documents/lrm/loremly
git status                  # review what will be committed
git add .
git commit -m "Loremly website"
git remote add origin git@github.com:<owner>/loremly.git
git push -u origin main
```

`brand-kit/` is the private brand kit. If the website repo is public, add `brand-kit/` to `.gitignore` before committing.

### Everyday use

```bash
git add .
git commit -m "Describe the change"
git push
```

`npm version patch` (or `minor` / `major`) also makes a git commit and a version tag. Push both with:

```bash
git push --follow-tags
```

---

## 3. First publish, step by step

### Step 1: Open the package folder

```bash
cd ~/Documents/lrm/loremly-npm
```

### Step 2: Turn on two-factor authentication (one time)

1. Sign in at <https://www.npmjs.com> as **loremly**.
2. Click your avatar, then **Account**, then **Two-Factor Authentication**, then **Enable**.
3. Scan the QR code with an authenticator app (Google Authenticator, Authy, 1Password…).
4. Save the recovery codes in your password manager.

### Step 3: Log in as `loremly`

```bash
npm login
```

A browser window opens. Sign in as **loremly**, not your personal account, then come back to the terminal.

### Step 4: Check which account is logged in

```bash
npm whoami
```

It must print **`loremly`**. If it shows another account:

```bash
npm logout
npm login
```

### Step 5: Publish

```bash
npm publish
```

This command:

1. Type-checks, builds and runs the tests automatically (`prepublishOnly`). It stops if anything fails.
2. Asks for a **one-time code**: type the 6 digits from your authenticator app.
3. Uploads the package and ends with a line like `+ loremly@0.1.0`.

To see exactly what will be uploaded without publishing:

```bash
npm pack --dry-run
```

### Step 6: Add your personal account as a second owner

```bash
npm owner add <your-personal-username> loremly
npm owner ls loremly
```

The second command should list both **loremly** and your personal account.

### Step 7: Check that it works

1. Open <https://www.npmjs.com/package/loremly>. The README should appear (it can take a minute or two).
2. Test it from a different folder:

```bash
cd ~
npx loremly@latest 2 sentences
npx loremly image 600x400
```

Both commands should print output.

---

## 4. Publishing updates

### 1. If the website's code changed, copy it over

The text engine, image code and presets are copied from the website (`../loremly/src/lib/`), so npm, the site and the API give the same results.

```bash
npm run sync
```

### 2. Commit your changes

In a git repo, `npm version` stops with "Git working directory not clean" if anything is uncommitted, so commit first:

```bash
git add .
git commit -m "Describe the change"
```

### 3. Bump the version

| Change | Command | Example |
|---|---|---|
| Bug fix | `npm version patch` | 0.1.0 → 0.1.1 |
| New feature, nothing breaks | `npm version minor` | 0.1.1 → 0.2.0 |
| Breaking change | `npm version major` | 0.2.0 → 1.0.0 |

This updates `package.json` and makes a git commit plus a tag such as `v0.1.1`.

### 4. Publish and push

```bash
npm whoami                # loremly or your personal account (both are owners)
npm publish
git push --follow-tags    # push the commit and the version tag to GitHub
```

---

## 5. Managing owners

Owners can be changed at any time after publishing, by any current owner.

```bash
npm owner ls loremly                  # list owners
npm owner add <username> loremly      # add an owner
npm owner rm <username> loremly       # remove an owner
```

**To hand the package to a different account:**

1. `npm owner add <new-account> loremly`
2. `npm owner rm <old-account> loremly`

**Rules:**

- Every owner has full control: they can publish, add or remove owners, and deprecate versions. Add only accounts you trust.
- A package always needs at least one owner, so the last one can't be removed.
- The package can be moved into an npm organization later if the team grows, and it keeps the name `loremly`.

---

## 6. What can't be changed after publishing

| Can't be changed | What to do instead |
|---|---|
| The package name | Publish a new package and run `npm deprecate loremly "Use <new-name> instead"` |
| A published version | `0.1.0` can never be uploaded again with different content. Publish `0.1.1`. |
| Unpublishing | Only possible within 72 hours and if no other package depends on it. After that, deprecate the version: `npm deprecate loremly@0.1.0 "Please upgrade"` |

---

## 7. Troubleshooting

| Error | Fix |
|---|---|
| `ENEEDAUTH` / `need auth` | You're not logged in. Run `npm login`. |
| `E403 … two-factor` or the one-time code is rejected | Use the current 6-digit code from your app, or turn on two-factor authentication ([First publish](#3-first-publish-step-by-step), step 2). |
| `E403 … You do not have permission` | You're logged in as an account that isn't an owner. Check `npm whoami`. |
| `E403 … cannot publish over previously published version` | That version already exists. Run `npm version patch`, then publish again. |
| Tests fail during `npm publish` | Run `npm test` to see which test failed. The tests that call loremly.com are skipped when there is no internet. |
| `npx loremly …` says "needs the sharp package" | Expected for PNG/JPG/WebP. Users install it with `npm install sharp`. SVG and photos work without it. |
| The npm page doesn't show the new version yet | Wait a few minutes. npm's website and CDN can lag behind. |
| `npm version` says "Git working directory not clean" | Commit your changes first (`git add .` then `git commit -m "…"`). |
| `git push` says `Permission denied (publickey)` or "repository not found" | Your SSH key belongs to a GitHub account without write access to the repo. Check with `ssh -T git@github.com`, and add that account to the repo or organization. |
| `git push` is rejected with "fetch first" | GitHub has commits you don't have. Run `git pull --rebase`, then `git push`. |

---

## 8. Useful commands

| Command | What it does |
|---|---|
| `npm run sync` | Copy the engine, image code and presets from the website |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Build `dist/` (ESM, CommonJS, types, CLI) |
| `npm test` | Run all tests (build first) |
| `npm pack --dry-run` | Show what would be uploaded |
| `npm whoami` | Show the logged-in npm account |
| `npm view loremly` | Show the published package info |
| `npm owner ls loremly` | List owners |
| `git status` | Show changed and uncommitted files |
| `git push --follow-tags` | Push commits and version tags to GitHub |
| `ssh -T git@github.com` | Show which GitHub account your SSH key logs in as |
