[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidatePattern('\S')]
    [string]$OldUsername,

    [Parameter(Position = 1)]
    [string]$Username,

    [Parameter(Position = 2)]
    [string]$Password,

    [Parameter(Position = 3)]
    [string]$Firstname,

    [Parameter(Position = 4)]
    [string]$Lastname
)

$ErrorActionPreference = 'Stop'
$ou = 'OU=Deelnemers,DC=BITSENBYTES,DC=local'

$changes = @{}
if (-not [string]::IsNullOrWhiteSpace($Username)) { $changes.SamAccountName = $Username }
if (-not [string]::IsNullOrWhiteSpace($Firstname)) { $changes.GivenName = $Firstname }
if (-not [string]::IsNullOrWhiteSpace($Lastname)) { $changes.Surname = $Lastname }
$changePassword = -not [string]::IsNullOrWhiteSpace($Password)

if ($changes.Count -eq 0 -and -not $changePassword) {
    throw 'Vul naast OldUsername minimaal een van de volgende velden in: Username, Password, Firstname of Lastname.'
}

$participants = @(Get-ADUser -Filter { SamAccountName -eq $OldUsername } -SearchBase $ou -Properties ProfilePath)
if ($participants.Count -ne 1) {
    throw "Er is niet precies een deelnemer met accountnaam '$OldUsername' gevonden in de deelnemers-OU."
}
$participant = $participants[0]
$renameAccount = $changes.ContainsKey('SamAccountName') -and $Username -cne $participant.SamAccountName
$renamedPath = $null
$action = 'Wijzig deelnemersaccount'

if ($renameAccount) {
    if ($Username -ne $participant.SamAccountName -and (Get-ADUser -Filter { SamAccountName -eq $Username })) {
        throw "De accountnaam '$Username' is al in gebruik."
    }

    $profileRoot = 'F:\Shares\Profile'
    $profileShare = '\\10.10.1.3\profile\'
    $oldFolderName = $participant.SamAccountName
    if ($participant.ProfilePath) {
        if (-not $participant.ProfilePath.StartsWith($profileShare, [StringComparison]::OrdinalIgnoreCase)) {
            throw "Het ingestelde profielpad '$($participant.ProfilePath)' valt buiten de profielshare."
        }
        $oldFolderName = $participant.ProfilePath.Substring($profileShare.Length).TrimEnd('\')
    }
    foreach ($name in @($oldFolderName, $Username)) {
        if ([string]::IsNullOrWhiteSpace($name) -or $name.IndexOfAny([IO.Path]::GetInvalidFileNameChars()) -ge 0 -or
            $name -match '[. ]$|^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)') {
            throw "'$name' is geen geldige profielmapnaam."
        }
    }

    $oldProfilePath = Join-Path $profileRoot $oldFolderName
    $newProfilePath = Join-Path $profileRoot $Username
    if (-not (Test-Path -LiteralPath $oldProfilePath -PathType Container)) {
        throw "De profielmap '$oldProfilePath' is niet gevonden."
    }
    if ($oldFolderName -ne $Username -and (Test-Path -LiteralPath $newProfilePath)) {
        throw "Het doelpad '$newProfilePath' bestaat al."
    }
    $changes.ProfilePath = "$profileShare$Username\"
    $action = "Wijzig deelnemersaccount en profielmap van '$oldProfilePath' naar '$newProfilePath'"
}

if ($PSCmdlet.ShouldProcess($OldUsername, $action)) {
    $passwordChanged = $false
    try {
        if ($renameAccount -and $oldFolderName -cne $Username) {
            $sourcePath = $oldProfilePath
            # Windows heeft een tussennaam nodig als alleen het hoofdlettergebruik verandert.
            if ($oldFolderName -eq $Username) {
                $tempName = [guid]::NewGuid().ToString('N')
                $tempPath = Join-Path $profileRoot $tempName
                Rename-Item -LiteralPath $sourcePath -NewName $tempName -Confirm:$false
                $renamedPath = $tempPath
                $sourcePath = $renamedPath
            }
            Rename-Item -LiteralPath $sourcePath -NewName $Username -Confirm:$false
            $renamedPath = $newProfilePath
        }
        if ($changePassword) {
            $securePassword = ConvertTo-SecureString -String $Password -AsPlainText -Force
            Set-ADAccountPassword -Identity $participant.ObjectGUID -Reset -NewPassword $securePassword -Confirm:$false
            $passwordChanged = $true
        }
        if ($changes.Count -gt 0) {
            Set-ADUser -Identity $participant.ObjectGUID @changes -Confirm:$false
        }
    } catch {
        $message = $_.Exception.Message
        if ($passwordChanged) { $message = "Het wachtwoord is al gewijzigd. $message" }
        if ($renamedPath) {
            try {
                if ($renamedPath -eq $oldProfilePath) {
                    Rename-Item -LiteralPath $renamedPath -NewName $tempName -Confirm:$false
                    $renamedPath = $tempPath
                }
                Rename-Item -LiteralPath $renamedPath -NewName $oldFolderName -Confirm:$false
            } catch {
                throw "$message De profielmap '$renamedPath' kon niet worden teruggezet naar '$oldProfilePath': $($_.Exception.Message)"
            }
        }
        throw $message
    }
    Write-Output "De wijzigingen voor deelnemer '$OldUsername' zijn opgeslagen."
}
