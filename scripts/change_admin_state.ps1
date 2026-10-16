[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$ResourceGroupName,

    [Parameter(Mandatory = $true)]
    [string]$LoadBalancerName,

    [Parameter(Mandatory = $true)]
    [string]$BackendPoolName,

    [Parameter(Mandatory = $true)]
    [string]$BackendServerIP
)


Write-Host "Fetching Load Balancer: $LoadBalancerName in Resource Group: $ResourceGroupName..."
$lb = Get-AzLoadBalancer -Name $LoadBalancerName -ResourceGroupName $ResourceGroupName

# Locate the target backend address pool
$pool = $lb.BackendAddressPools | Where-Object { $_.Name -eq $BackendPoolName }
if (-null -eq $pool) {
    throw "Backend pool '$BackendPoolName' not found on Load Balancer '$LoadBalancerName'."
}

# Find and update the specific backend address configuration's admin state to DOWN
$found = $false
foreach ($address in $pool.LoadBalancerBackendAddresses) {
    if ($address.IpAddress -eq $BackendServerIP) {
        Write-Host "Found target IP $BackendServerIP. Setting Administrative State to DOWN..."
        $address.AdminState = "Down"
        $found = $true
        break
    }
}

if (-not $found) {
    Write-Error "Backend server IP '$BackendServerIP' was not found inside the backend pool '$BackendPoolName'."
    exit 1
}

Write-Host "Updating Load Balancer configuration in Azure..."
Set-AzLoadBalancer -LoadBalancer $lb | Out-Null

Write-Host "Successfully changed the state of backend pool object ($BackendServerIP) to DOWN."
