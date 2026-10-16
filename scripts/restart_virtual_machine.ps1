param (
    [Parameter(Mandatory=$true)]
    [string]$ResourceGroupName,

    [Parameter(Mandatory=$true)]
    [string]$VMName
)

$ErrorActionPreference = "Stop"

Write-Host "Target Resource Group: $ResourceGroupName"
Write-Host "Target VM Name: $VMName"

Write-Host "Initiating restart sequence for Azure Virtual Machine: $VMName..."

# Restart the VM. 
Restart-AzVM -ResourceGroupName $ResourceGroupName -Name $VMName

Write-Host "Successfully issued restart command to Azure for VM: $VMName."