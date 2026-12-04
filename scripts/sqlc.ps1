$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
$sqlc = Join-Path $env:USERPROFILE 'go\bin\sqlc.exe'
if (Test-Path $sqlc) { & $sqlc generate } else { go run github.com/sqlc-dev/sqlc/cmd/sqlc@v1.31.1 generate }
