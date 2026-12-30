#Requires -Version 7.0
$ErrorActionPreference = 'Stop'
function Invoke-UniveerProgram([string]$Name,[string[]]$Arguments) {
    $spec = [System.Diagnostics.ProcessStartInfo]::new((Get-Command $Name -CommandType Application | Select-Object -First 1).Source)
    $spec.WorkingDirectory = Split-Path -LiteralPath $PSScriptRoot
    $spec.UseShellExecute = $false
    foreach($item in $Arguments){$spec.ArgumentList.Add($item)}
    $process = [System.Diagnostics.Process]::Start($spec)
    try {
        $process.WaitForExit()
        if($process.ExitCode -ne 0){throw "Échec de $Name, code $($process.ExitCode)."}
    } finally { $process.Dispose() }
}
Invoke-UniveerProgram 'node.exe' @('pitch/plans.mjs')
Invoke-UniveerProgram 'ffmpeg.exe' @(
    '-hide_banner','-loglevel','error','-y','-start_number','1','-i','dist/plans/%d.png',
    '-vf','zoompan=z=1.0:d=150:s=1080x1920:fps=25,format=yuv420p,fade=in:n=9,fade=out:s=1488:n=12',
    '-c:v','libx264','-preset','veryfast','-threads','4','-crf','16','-movflags','+faststart',
    '-an','dist/UNIVEER-Pitch.mp4'
)
Write-Output 'Vidéo exportée dans dist/UNIVEER-Pitch.mp4'
