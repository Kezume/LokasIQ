$baseUrl = "http://localhost:8080/api/v1"

Write-Host "1. Registering user..."
$registerRes = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body '{"email":"test2@email.com", "password":"password123", "full_name":"Test User"}' -ContentType "application/json"
$registerRes

Write-Host "`n2. Logging in..."
$loginRes = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body '{"email":"test2@email.com", "password":"password123"}' -ContentType "application/json"
$loginRes
$token = $loginRes.token

Write-Host "`n3. Getting User Me..."
$headers = @{ "Authorization" = "Bearer $token" }
$meRes = Invoke-RestMethod -Uri "$baseUrl/user/me" -Method Get -Headers $headers
$meRes

Write-Host "`n4. Creating Analysis..."
$analysisBody = @{
    business_type = "Kuliner"
    latitude = -6.2088
    longitude = 106.8456
    radius = 1500
} | ConvertTo-Json

$analysisRes = Invoke-RestMethod -Uri "$baseUrl/analysis/" -Method Post -Body $analysisBody -Headers $headers -ContentType "application/json"
$analysisRes

Write-Host "`n5. Creating Midtrans Upgrade Invoice..."
$upgradeBody = @{
    tier = "Pro"
} | ConvertTo-Json

$upgradeRes = Invoke-RestMethod -Uri "$baseUrl/subscribe" -Method Post -Body $upgradeBody -Headers $headers -ContentType "application/json"
$upgradeRes
