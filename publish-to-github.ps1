$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/reyessebas/dashboardassistpoint.git"

if (-not (Test-Path ".git")) {
  git init
}

git add .
$changes = git diff --cached --name-only
if ($changes) {
  git commit -m "Deploy Assist Point HD bilingual website"
}

git branch -M main
$origin = git remote 2>$null | Select-String "^origin$"
if ($origin) {
  git remote set-url origin $RepoUrl
} else {
  git remote add origin $RepoUrl
}

git push -u origin main
Write-Host "Published to $RepoUrl"
