param([switch]$Release, [switch]$EmulatorTest, [switch]$Check)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
# Use developer tools already installed on this machine, including Android Studio's bundled JDK.
$androidRoot = @($env:ANDROID_HOME,$env:ANDROID_SDK_ROOT,"$env:LOCALAPPDATA\Android\Sdk") |
 Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Container) } | Select-Object -First 1
$javaRoot = @($env:JAVA_HOME,"$env:ProgramFiles\Android\Android Studio\jbr") |
 Where-Object { $_ -and (Test-Path -LiteralPath (Join-Path $_ 'bin\javac.exe')) } | Select-Object -First 1
if($javaRoot){$env:JAVA_HOME=$javaRoot; $env:Path="$javaRoot\bin;$env:Path"}
if($androidRoot){
 $env:ANDROID_HOME=$androidRoot
 $env:Path="$androidRoot\platform-tools;$androidRoot\emulator;$env:Path"
}
if($env:GRADLE_HOME){$env:Path="$env:GRADLE_HOME\bin;$env:Path"}
$missing = @()
foreach($name in @('node','java','javac','gradle')){
 if(!(Get-Command $name -ErrorAction SilentlyContinue)){$missing+=$name}
}
if(!$androidRoot -or !(Test-Path "$androidRoot\platforms\android-35\android.jar")){$missing+='Android SDK Platform 35'}
if($EmulatorTest){
 foreach($name in @('adb','emulator')){
  if(!(Get-Command $name -ErrorAction SilentlyContinue)){$missing+=$name}
 }
}
if($missing.Count){throw "Missing Android build prerequisites - $($missing -join ', '). See README.md."}
if($Check){Write-Output 'Required build paths found. Run without -Check to build and lint.';return}
if($Release){
 foreach($name in @('STRIDE_KEYSTORE','STRIDE_STORE_PASSWORD','STRIDE_KEY_ALIAS','STRIDE_KEY_PASSWORD')){if(![Environment]::GetEnvironmentVariable($name)){throw "Missing signing setting $name"}}
 if(!(Test-Path -LiteralPath $env:STRIDE_KEYSTORE -PathType Leaf)){throw 'Signing key unavailable.'}
}
node test.cjs
if($LASTEXITCODE){throw 'Application tests failed'}
node providers-test.cjs
if($LASTEXITCODE){throw 'Provider tests failed'}
node account-test.mjs
if($LASTEXITCODE){throw 'Account tests failed'}
$variant=if($Release){'Release'}else{'Debug'}
gradle -p android ":app:assemble$variant" ":app:lint$variant"
if($LASTEXITCODE){throw 'Gradle build or lint failed'}
$flavor=$variant.ToLowerInvariant()
$apk=Resolve-Path -LiteralPath "android/app/build/outputs/apk/$flavor/app-$flavor.apk"
Get-FileHash -LiteralPath $apk
if($EmulatorTest){
 if(!(Get-Command adb -ErrorAction SilentlyContinue)){throw 'Missing Android platform tools'}
 $devices=@(adb devices |Where-Object {$_ -match '^emulator-\d+\s+device$'})
 if($devices.Count -ne 1){throw 'Run exactly one Android emulator. Physical devices are excluded.'}
 $serial=($devices[0] -split '\s+')[0]
 adb -s $serial install -r $apk
 if($LASTEXITCODE){throw 'Install failed. Existing installations have been preserved.'}
 adb -s $serial shell am start -W -n app.stride.training/.MainActivity
 if($LASTEXITCODE){throw 'Launch failed'}
 Start-Sleep -Seconds 12
 $processId=adb -s $serial shell pidof app.stride.training
 if(!$processId){throw 'App exited during startup'}
 Write-Output "Emulator launch passed on $serial. Health, login and photo flows require separate validation."
}
