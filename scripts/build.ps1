$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
$templ = Join-Path $env:USERPROFILE 'go\bin\templ.exe'
if (Test-Path $templ) { & $templ generate } else { go run github.com/a-h/templ/cmd/templ@v0.3.1118 generate }
go build -o bin\portfolio.exe ./cmd/server
