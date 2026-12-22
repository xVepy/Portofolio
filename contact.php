<?php
// Contact form handler. Delivery: Discord webhook from env DISCORD_WEBHOOK_URL if set, otherwise mail() to owner. Never hardcode webhook URLs here.
header('Content-Type: application/json; charset=utf-8');
function respond($ok, $message, $code) {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $message]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed.', 405);
}
function field($key, $max) {
    $v = isset($_POST[$key]) ? trim((string)$_POST[$key]) : '';
    if (strlen($v) > $max) $v = substr($v, 0, $max);
    return $v;
}
if (field('company_website', 200) !== '') {
    respond(true, 'Message sent. I will reply soon.', 200);
}
$name = field('name', 100);
$email = field('email', 150);
$type = field('project_type', 100);
$budget = field('budget', 50);
$message = field('message', 3000);
if ($name === '' || $email === '' || $type === '' || $message === '') {
    respond(false, 'Please fill in name, email, project type, and project details.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.', 422);
}
$ownerEmail = 'tiarismuhammadbach@gmail.com';
$subject = 'New project inquiry from ' . $name;
$body = "Name: $name\nEmail: $email\nProject type: $type\nBudget: $budget\n\n$message\n";
$sent = false;
$webhook = getenv('DISCORD_WEBHOOK_URL');
if ($webhook && function_exists('curl_init')) {
    $payload = json_encode(['content' => "**New project inquiry**\n" . $body]);
    $ch = curl_init($webhook);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 8);
    curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $sent = ($code >= 200 && 299 >= $code);
}
if (!$sent) {
    $host = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : 'localhost';
    $headers = 'From: no-reply@' . $host . "\r\n" . 'Reply-To: ' . $email . "\r\n" . 'Content-Type: text/plain; charset=utf-8';
    $sent = @mail($ownerEmail, $subject, $body, $headers);
}
if ($sent) {
    respond(true, 'Message sent. I will reply soon.', 200);
}
respond(false, 'Failed to send. Please email me directly at tiarismuhammadbach@gmail.com', 500);
