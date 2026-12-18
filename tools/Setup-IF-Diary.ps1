# From the extracted ZIP, run the copy beside IF-Diary.bundle.
# Source and extension installation never overwrite files in a non-empty directory.
[CmdletBinding()]
param(
    [string] $Destination = (Join-Path $HOME 'IF-Diary'),
    [string] $SillyTavernRoot,
    [switch] $Publish
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
function Invoke-DiaryGit {
    param([Parameter(ValueFromRemainingArguments=$true)][string[]] $Arguments)
    & git @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Git command failed ($LASTEXITCODE)." }
}
function Test-DiaryFolderEmpty {
    param([string] $Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $true }
    if (-not (Test-Path -LiteralPath $Path -PathType Container)) { return $false }
    return ($null -eq (Get-ChildItem -LiteralPath $Path -Force | Select-Object -First 1))
}
$bundle = Join-Path $PSScriptRoot 'IF-Diary.bundle'
if (-not (Test-Path -LiteralPath $bundle -PathType Leaf)) {
    throw 'Extract the entire Windows ZIP. Run Setup-IF-Diary.ps1 beside IF-Diary.bundle.'
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git is required. The IF-Diary subfolder also contains ready-to-use extension files.'
}
$Destination = [System.IO.Path]::GetFullPath($Destination)
$ref = Invoke-DiaryGit bundle list-heads $bundle refs/heads/main
if (-not $ref) { throw 'Missing main branch in bundle.' }
$expected = ($ref -split '\s+')[0]
if (Test-DiaryFolderEmpty $Destination) {
    $parent = Split-Path -Parent $Destination
    [System.IO.Directory]::CreateDirectory($parent) | Out-Null
    Invoke-DiaryGit clone --branch main --single-branch -- $bundle $Destination
    Invoke-DiaryGit -C $Destination remote remove origin
} elseif (-not (Test-Path -LiteralPath (Join-Path $Destination '.git') -PathType Container)) {
    throw "Destination is not empty. No files changed. Choose an empty -Destination or back up your existing project. $Destination"
}
$head = Invoke-DiaryGit -C $Destination rev-parse HEAD
$branch = Invoke-DiaryGit -C $Destination branch --show-current
if ($head -ne $expected -or $branch -ne 'main') {
    throw 'Existing Git project has different history. Left unchanged.'
}
if (Invoke-DiaryGit -C $Destination status --porcelain) {
    throw 'Existing project contains changes. Left unchanged.'
}
Write-Host "IF-Diary is ready in $Destination ($head)"
if ($SillyTavernRoot) {
    $base = Join-Path $SillyTavernRoot 'data/default-user/extensions'
    if (-not (Test-Path -LiteralPath (Join-Path $SillyTavernRoot 'public/script.js')) -or
        -not (Test-Path -LiteralPath $base -PathType Container)) {
        throw 'Could not locate the SillyTavern default-user extension directory.'
    }
    $install = Join-Path $base 'IF-Diary'
    if (-not (Test-DiaryFolderEmpty $install)) { throw "Already installed. No files overwritten. $install" }
    [System.IO.Directory]::CreateDirectory($install) | Out-Null
    foreach ($file in @('index.js','manifest.json','style.css','prompts','src')) {
        Copy-Item -LiteralPath (Join-Path $Destination $file) -Destination $install -Recurse
    }
    Write-Host "Extension copied to $install. Reload SillyTavern."
}
if ($Publish) {
    if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'Install GitHub CLI, then run this command again.' }
    & gh auth status --hostname github.com
    if ($LASTEXITCODE -ne 0) {
        & gh auth login --hostname github.com --git-protocol https --web
        if ($LASTEXITCODE -ne 0) { throw 'GitHub sign-in was not completed.' }
    }
    if (Invoke-DiaryGit -C $Destination remote) {
        throw 'A remote already exists. No push was attempted.'
    }
    $env:GH_HOST = 'github.com'
    & gh repo create IF-Diary --private --source $Destination --remote origin --push
    if ($LASTEXITCODE -ne 0) { throw 'Check GitHub CLI output. The local project is intact.' }
    & gh repo view "$(gh api user --jq .login)/IF-Diary" --json url,visibility
    if ($LASTEXITCODE -ne 0) { throw 'Could not verify visibility and URL.' }
}
