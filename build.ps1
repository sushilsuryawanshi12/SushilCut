# Build standalone offline SushilCut.exe using built-in Windows .NET C# compiler
$ErrorActionPreference = "Stop"
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (!(Test-Path $csc)) {
  throw "Could not find .NET C# compiler at $csc"
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
& $csc /nologo /optimize+ /target:winexe `
  /win32icon:"$root\favicon.ico" `
  /out:"$root\SushilCut.exe" `
  /resource:"$root\index.html,index.html" `
  /resource:"$root\styles.css,styles.css" `
  /resource:"$root\shapes.js,shapes.js" `
  /resource:"$root\fx.js,fx.js" `
  /resource:"$root\app.js,app.js" `
  /resource:"$root\favicon.ico,favicon.ico" `
  "$root\launcher\Program.cs"

Write-Host "Built $root\SushilCut.exe successfully."
