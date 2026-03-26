$ErrorActionPreference = "Stop"

$wasmSource = Join-Path $PSScriptRoot "..\\node_modules\\@mediapipe\\tasks-vision\\wasm"
$wasmTarget = Join-Path $PSScriptRoot "..\\public\\mediapipe\\wasm"
$modelTargetDir = Join-Path $PSScriptRoot "..\\public\\models"
$modelTarget = Join-Path $modelTargetDir "pose_landmarker_lite.task"
$modelUrl = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"

New-Item -ItemType Directory -Force $wasmTarget | Out-Null
Copy-Item (Join-Path $wasmSource "*") $wasmTarget -Force

New-Item -ItemType Directory -Force $modelTargetDir | Out-Null
if (-not (Test-Path $modelTarget)) {
  Invoke-WebRequest -Uri $modelUrl -OutFile $modelTarget
}
