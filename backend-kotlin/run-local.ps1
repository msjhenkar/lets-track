param([switch]$Verify)
$ErrorActionPreference = 'Stop'
$previous = @{}
foreach ($name in 'DB_URL','DB_USER','DB_PASSWORD','JWT_SECRET','DB_INIT') {
    $previous[$name] = [Environment]::GetEnvironmentVariable($name)
}
$config = Import-Clixml (Join-Path $env:LOCALAPPDATA 'OfferPath\mysql.xml')
$env:DB_URL = $config.Url
$env:DB_USER = $config.Login.UserName
$env:DB_PASSWORD = $config.Login.GetNetworkCredential().Password
$env:JWT_SECRET = $config.Signing.GetNetworkCredential().Password
$env:DB_INIT = 'never'
Push-Location $PSScriptRoot
try {
    $ErrorActionPreference = 'Continue'
    if ($Verify) {
        .\mvnw.cmd '-Dtest=MySqlCheck' test
    } else {
        .\mvnw.cmd spring-boot:run
    }
    if ($LASTEXITCODE -ne 0) { throw "Maven failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
    foreach ($name in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($name, $previous[$name])
    }
}
