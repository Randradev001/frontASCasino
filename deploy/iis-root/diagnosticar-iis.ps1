param(
  [string]$HostName = 'adpsmart.cl'
)

$ErrorActionPreference = 'Stop'
Import-Module WebAdministration

$sites = @(Get-Website | Where-Object {
  @($_.Bindings.Collection | ForEach-Object { $_.bindingInformation }) -match [regex]::Escape($HostName)
})
if ($sites.Count -ne 1) {
  Write-Output "Sitios coincidentes para $HostName`: $($sites.Count)"
  Get-Website | Select-Object Name, Id, PhysicalPath, @{ Name = 'Bindings'; Expression = { $_.Bindings.Collection.bindingInformation -join ', ' } }
  throw 'Indique el nombre del sitio IIS que atiende el dominio.'
}

$site = $sites[0]
$physicalPath = [Environment]::ExpandEnvironmentVariables($site.PhysicalPath)
$defaultDocument = Get-WebConfigurationProperty -PSPath "IIS:\Sites\$($site.Name)" -Filter 'system.webServer/defaultDocument' -Name enabled
Write-Output "Sitio: $($site.Name) (ID $($site.Id))"
Write-Output "Ruta fisica de /: $physicalPath"
Write-Output "La ruta existe: $(Test-Path -LiteralPath $physicalPath)"
Write-Output "index.html: $(Test-Path -LiteralPath (Join-Path $physicalPath 'index.html'))"
Write-Output "adp-root-redirect.html: $(Test-Path -LiteralPath (Join-Path $physicalPath 'adp-root-redirect.html'))"
Write-Output "web.config: $(Test-Path -LiteralPath (Join-Path $physicalPath 'web.config'))"
Write-Output "Documento predeterminado habilitado: $($defaultDocument.Value)"
Get-WebApplication -Site $site.Name | Select-Object Path, PhysicalPath | Format-Table -AutoSize

$logDirectory = Join-Path $env:SystemDrive "inetpub\logs\LogFiles\W3SVC$($site.Id)"
if (-not (Test-Path -LiteralPath $logDirectory)) {
  Write-Output "No se encontro el directorio de logs predeterminado: $logDirectory"
  exit 0
}
$logFile = Get-ChildItem -LiteralPath $logDirectory -Filter '*.log' -File |
  Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $logFile) {
  Write-Output "No hay logs en $logDirectory"
  exit 0
}

$fieldsLine = Get-Content -LiteralPath $logFile.FullName -TotalCount 30 |
  Where-Object { $_ -like '#Fields:*' } | Select-Object -Last 1
if (-not $fieldsLine) {
  Write-Output "No se encontro la cabecera #Fields en $($logFile.Name)"
  exit 0
}
$fields = ($fieldsLine -replace '^#Fields:\s*', '') -split '\s+'
$uriIndex = [array]::IndexOf($fields, 'cs-uri-stem')
$statusIndex = [array]::IndexOf($fields, 'sc-status')
$substatusIndex = [array]::IndexOf($fields, 'sc-substatus')
$win32Index = [array]::IndexOf($fields, 'sc-win32-status')
if (@($uriIndex, $statusIndex, $substatusIndex, $win32Index) -contains -1) {
  Write-Output "El log no contiene las columnas necesarias: $($logFile.Name)"
  exit 0
}

Write-Output "Ultimos errores 403 de / en $($logFile.Name):"
Get-Content -LiteralPath $logFile.FullName -Tail 2000 |
  Where-Object { $_ -and -not $_.StartsWith('#') } |
  ForEach-Object {
    $values = $_ -split '\s+'
    if ($values.Count -gt $win32Index -and $values[$uriIndex] -eq '/' -and $values[$statusIndex] -eq '403') {
      [pscustomobject]@{
        Fecha = "$($values[0]) $($values[1])"
        URI = $values[$uriIndex]
        Estado = $values[$statusIndex]
        Subestado = $values[$substatusIndex]
        Win32 = $values[$win32Index]
      }
    }
  } | Select-Object -Last 5 | Format-Table -AutoSize
