$sdkDir = "d:\BestBill-apk\sdk"
$jdkPath = "$sdkDir\jdk-21"
$sdkHome = "$sdkDir\android-sdk"

$env:JAVA_HOME = $jdkPath
$env:ANDROID_HOME = $sdkHome
$env:PATH = "$jdkPath\bin;$sdkHome\cmdline-tools\latest\bin;$env:PATH"

$keystorePropsPath = "d:\BestBill-Admin\android\keystore.properties"
if (!(Test-Path $keystorePropsPath)) {
    Write-Error "Missing $keystorePropsPath. Cannot sign Play Store release bundle."
    exit 1
}

$propsContent = Get-Content $keystorePropsPath -Raw
if ($propsContent -match "YOUR_KEYSTORE_PASSWORD") {
    Write-Error "Please replace YOUR_KEYSTORE_PASSWORD in $keystorePropsPath with your actual keystore password first."
    exit 1
}

# Ensure local.properties points to portable Android SDK
Set-Content -Path "d:\BestBill-Admin\android\local.properties" -Value "sdk.dir=d:/BestBill-apk/sdk/android-sdk"

# Build web distribution & sync Capacitor assets
Write-Host "Building Web Distribution..."
Set-Location "d:\BestBill-Admin"
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx cap sync android
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Compile signed Android App Bundle (.aab) with Gradle
Write-Host "Compiling Signed Play Store AAB with Gradle..."
Set-Location "d:\BestBill-Admin\android"
.\gradlew.bat bundleRelease --no-daemon
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$outputAab = "d:\BestBill-Admin\android\app\build\outputs\bundle\release\app-release.aab"
$targetName = "d:\BestBill-Admin\BestBill-Admin.aab"
if (Test-Path $outputAab) {
    Copy-Item -Path $outputAab -Destination $targetName -Force
    (Get-Item $targetName).LastWriteTime = Get-Date
    Write-Host "----------------------------------------"
    Write-Host "SIGNED PLAY STORE AAB COMPILED SUCCESSFULLY!"
    Write-Host "Location: $targetName"
    Write-Host "Timestamp: $(Get-Date)"
    Write-Host "----------------------------------------"
} else {
    Write-Error "Build failed. Expected AAB not found at $outputAab"
    exit 1
}
