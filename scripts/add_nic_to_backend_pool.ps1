param (
    [Parameter(Mandatory=$true)]
    [string]$resourceGroupName,

    [Parameter(Mandatory=$true)]
    [string]$nicName,

    [Parameter(Mandatory=$true)]
    [string]$loadBalancerName,

    [Parameter(Mandatory=$true)]
    [string]$backendPoolName
)

$ErrorActionPreference = "Stop"

Write-Host "Fetching Load Balancer: $loadBalancerName in Resource Group: $resourceGroupName..."

$lb = Get-AzLoadBalancer -Name $loadBalancerName -ResourceGroupName  $resourceGroupName

Write-Host "Fetching Backendpool: $backendPoolName in LoadBalancer: $loadBalancerName..."
$backendPool = Get-AzLoadBalancerBackendAddressPoolConfig -LoadBalancer $lb -Name $backendPoolName

Write-Host "Fetching Nic: $nicName in Resource Group: $resourceGroupName..."
$nic = Get-AzNetworkInterface -Name $nicName -ResourceGroupName $resourceGroupName

foreach ($ipConfig in $nic.IpConfigurations){
    $ipConfig.LoadBalancerBackendAddressPools = $backendPool
}

Set-AzNetworkInterface -NetworkInterface $nic