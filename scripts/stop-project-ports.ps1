$ports = @(3000, 5000, 5050, 7777, 7780)
$killed = @()

foreach ($port in $ports) {
  $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique

  foreach ($processId in $listeners) {
    if ($processId -and $processId -ne 0) {
      try {
        Stop-Process -Id $processId -Force -ErrorAction Stop
        $killed += [pscustomobject]@{
          Port = $port
          Pid = $processId
          Status = 'stopped'
        }
      } catch {
        $killed += [pscustomobject]@{
          Port = $port
          Pid = $processId
          Status = 'failed'
        }
      }
    }
  }
}

if ($killed.Count -eq 0) {
  Write-Output 'No listeners found on project ports.'
} else {
  $killed | Sort-Object Port, Pid | Format-Table -AutoSize | Out-String | Write-Output
}
