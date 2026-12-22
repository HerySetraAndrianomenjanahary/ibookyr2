@echo off
setlocal
cd /d "%~dp0"
set "repo=HerySetraAndrianomenjanahary/iBooky"
if not exist .git git init -b main
git rev-parse --verify HEAD >nul 2>&1
if not errorlevel 1 goto account
git add -- .gitignore README.md Launch-iBooky.cmd Create-Private-GitHub.cmd scripts/preview.mjs astro.config.mjs package.json tsconfig.json public src || goto failed
git commit --only -m "Build iBooky storefront and Windows local launcher" -- .gitignore README.md Launch-iBooky.cmd Create-Private-GitHub.cmd scripts/preview.mjs astro.config.mjs package.json tsconfig.json public src || goto failed
:account
gh api user --jq .login | findstr /ix "HerySetraAndrianomenjanahary" >nul
if errorlevel 1 (
  echo Check your internet connection and sign in with gh auth login for HerySetraAndrianomenjanahary.
  goto failed
)
git rev-parse --verify main >nul || goto failed
git remote get-url origin >nul 2>&1
if not errorlevel 1 goto verify
gh repo create "%repo%" --private --source=. --remote=origin || goto failed
:verify
git remote get-url --push --all origin | findstr /vix /l "https://github.com/%repo%.git https://github.com/%repo% git@github.com:%repo%.git" >nul
if not errorlevel 1 goto failed
git remote get-url --push --all origin | findstr /ix /l "https://github.com/%repo%.git https://github.com/%repo% git@github.com:%repo%.git" >nul || goto failed
gh repo view "%repo%" --json visibility --jq .visibility | findstr /ix "PRIVATE" >nul || goto failed
git push -u origin main || goto failed
echo Private repository ready at https://github.com/%repo%
pause
exit /b 0
:failed
echo Setup stopped. Check the GitHub account, repository visibility and origin above.
pause
exit /b 1
