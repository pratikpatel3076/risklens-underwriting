Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

npm install
node server/selftest.js

if (-not (Test-Path .git)) { git init }
git add -A
git status
git diff --cached --stat
git log -5 --oneline 2>$null

$msg = @"
Add working RiskLens Underwriting app with v2.1 scoring model.

Complete queue, analyzer, monitoring, fairness, fraud, audit, and settings modules.
"@

git commit -m $msg
git branch -M main
git remote remove origin 2>$null
git remote add origin https://github.com/gnanadeep30805/RiskLens-Underwriting.git
git push -u origin main
Write-Host "Pushed to https://github.com/gnanadeep30805/RiskLens-Underwriting"
