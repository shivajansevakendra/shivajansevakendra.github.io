<?php
header("Content-Type: application/json; charset=UTF-8");

$keyFile = "server_key_config.txt";
$backupFile = "vault_9301_shiva_data.json";
$lockFile = "login_attempts.json";

if (!file_exists($keyFile)) {
    file_put_contents($keyFile, "Shiva@9301#CSC");
}
$SECRET_KEY = trim(file_get_contents($keyFile));

// ग्राहकों के लिए केवल पब्लिक डेटा (टोकन, UPI और दुकान की जानकारी) भेजने का सुरक्षित रास्ता
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['public']) && $_GET['public'] === '1') {
    if (file_exists($backupFile)) {
        $allData = json_decode(file_get_contents($backupFile), true);
        echo json_encode([
            "status" => "success",
            "appTokens" => $allData["appTokens"] ?? [],
            "whiteLabelCfg" => $allData["whiteLabelCfg"] ?? [],
            "shopUpiId" => $allData["shopUpiId"] ?? ""
        ]);
    } else {
        echo json_encode(["status" => "empty"]);
    }
    exit;
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$attempts = file_exists($lockFile) ? json_decode(file_get_contents($lockFile), true) : [];
if (isset($attempts[$ip]) && $attempts[$ip]['count'] >= 5 && (time() - $attempts[$ip]['time']) < 600) {
    http_response_code(429);
    echo json_encode(["status" => "error", "message" => "🚫 बहुत अधिक गलत प्रयास! 10 मिनट बाद प्रयास करें।"]);
    exit;
}

$clientKey = $_SERVER['HTTP_X_SHIVA_KEY'] ?? '';
$newKey = $_SERVER['HTTP_X_NEW_KEY'] ?? '';

if (!hash_equals($SECRET_KEY, $clientKey)) {
    $attempts[$ip] = ['count' => ($attempts[$ip]['count'] ?? 0) + 1, 'time' => time()];
    file_put_contents($lockFile, json_encode($attempts));
    http_response_code(403);
    echo json_encode(["status" => "error", "message" => "❌ गलत सर्वर पासवर्ड!"]);
    exit;
}

unset($attempts[$ip]);
file_put_contents($lockFile, json_encode($attempts));

if (!empty($newKey)) {
    if (strlen($newKey) < 8) {
        echo json_encode(["status" => "error", "message" => "नया पासवर्ड कम से कम 8 अक्षरों का मजबूत रखें!"]);
    } else {
        file_put_contents($keyFile, trim($newKey));
        echo json_encode(["status" => "success", "message" => "✅ सर्वर पासवर्ड सफलतापूर्वक बदल दिया गया है!"]);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawData = file_get_contents("php://input");
    if (!empty($rawData) && strlen($rawData) < 2000000 && json_decode($rawData) !== null) {
        file_put_contents($backupFile, $rawData);
        echo json_encode(["status" => "success", "message" => "✅ डेटा और पब्लिक स्टेटस सर्वर पर लाइव अपडेट हो गया!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "अमान्य या बहुत बड़ा डेटा।"]);
    }
} else {
    echo file_exists($backupFile) ? file_get_contents($backupFile) : json_encode(["status" => "empty"]);
}
?>
