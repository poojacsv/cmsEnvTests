param (
    [Parameter(Mandatory=$true)]
    [string]$resourceGroupName,

    [Parameter(Mandatory=$true)]
    [string]$nicName
)

$ErrorActionPreference = "Stop"


Write-Host "Fetching Nic: $nicName in Resource Group: $resourceGroupName..."
$nic = Get-AzNetworkInterface -Name $nicName  -ResourceGroupName $resourceGroupName
$nic.IpConfigurations.LoadBalancerBackendAddressPools

foreach ($ipConfig in $nic.IpConfigurations){
    $ipConfig.LoadBalancerBackendAddressPools =$null
}

Set-AzNetworkInterface -NetworkInterface $nic