param([int]$Port = 8080)

$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.ico'  = 'image/x-icon'
  '.woff2' = 'font/woff2'
  '.woff' = 'font/woff'
  '.ttf'  = 'font/ttf'
  '.txt'  = 'text/plain; charset=utf-8'
  '.md'   = 'text/markdown; charset=utf-8'
}

function Write-Bytes($response, [int]$status, [string]$type, [byte[]]$bytes) {
  $response.StatusCode = $status
  $response.ContentType = $type
  $response.Headers.Add('Cache-Control', 'no-store')
  if ($null -ne $bytes -and $bytes.Length -gt 0) {
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
  }
}

try {
  $listener.Start()
  Write-Host "ORBITA disponible en $prefix"
  Write-Host "Pulsa Ctrl+C para detener el servidor."
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    try {
      $relative = [System.Uri]::UnescapeDataString($request.Url.AbsolutePath.TrimStart('/'))
      if ([string]::IsNullOrWhiteSpace($relative)) { $relative = 'index.html' }
      if ($relative -eq 'favicon.ico') {
        Write-Bytes $response 204 'image/x-icon' ([byte[]]@())
      } else {
        $full = [System.IO.Path]::GetFullPath((Join-Path $root $relative))
        if (-not $full.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
          Write-Bytes $response 403 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('403 Prohibido'))
        } elseif (Test-Path -LiteralPath $full -PathType Leaf) {
          $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
          $type = $mime[$ext]
          if (-not $type) { $type = 'application/octet-stream' }
          Write-Bytes $response 200 $type ([System.IO.File]::ReadAllBytes($full))
        } else {
          Write-Bytes $response 404 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('404 No encontrado'))
        }
      }
    } catch {
      try {
        Write-Bytes $response 500 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('500 Error del servidor'))
      } catch { }
    } finally {
      try { $response.OutputStream.Close() } catch { }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
