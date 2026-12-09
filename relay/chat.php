<?php
// Manitoba Micro chat relay: forwards a microbe chat to OpenRouter with a server-side key,
// so students can chat without their own key. Nothing is stored except hashed per-visitor counters.
//
// Key:   ~/.config/manitoba-micro/openrouter.key  (outside the web root, chmod 600)
// Limits: cheap models only, short replies, per-visitor and daily caps. Use a credit-capped key too.

const ALLOWED_ORIGINS = ['https://cryomics.org', 'https://www.cryomics.org', 'https://rec3141.github.io'];
const MODELS = ['anthropic/claude-haiku-5.5', 'qwen/qwen4-35b-a3b', 'deepseek/deepseek-v4.1-flash', 'openai/gpt-6-luna'];
const DEFAULT_MODEL = 'anthropic/claude-haiku-5.5';
const MAX_TOKENS = 1200, MAX_MESSAGES = 14, MAX_CHARS = 90000;
const PER_HOUR = 400, PER_DAY = 1500, ALL_PER_DAY = 4000; // per visitor IP: a whole classroom often shares one school address

// PHP-FPM on DreamHost has no HOME: chat.php sits in ~/<site>/manitoba-micro/, so home is two levels up
$home = getenv('HOME') ?: (function_exists('posix_getpwuid') ? posix_getpwuid(posix_geteuid())['dir'] : dirname(__DIR__, 2));
$conf = "$home/.config/manitoba-micro";

function fail($code, $msg) {
  http_response_code($code);
  header('Content-Type: application/json');
  echo json_encode(['error' => $msg]);
  exit;
}

// CORS: the game on GitHub Pages and on cryomics.org
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
  if (!in_array($origin, ALLOWED_ORIGINS, true)) fail(403, 'This chat relay only serves Manitoba Micro.');
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Vary: Origin');
  header('Access-Control-Allow-Methods: POST, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Access-Control-Max-Age: 86400');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'POST only');

$key = @trim(file_get_contents("$conf/openrouter.key"));
if (!$key) fail(503, 'The shared chat is not set up yet.');

// ---- validate the request: only what the game sends ----
$in = json_decode(file_get_contents('php://input', false, null, 0, 400000), true);
if (!is_array($in) || !isset($in['messages']) || !is_array($in['messages'])) fail(400, 'Bad request');
$msgs = array_slice($in['messages'], -MAX_MESSAGES);
$chars = 0;
foreach ($msgs as $m) {
  if (!is_array($m) || !in_array($m['role'] ?? '', ['system', 'user', 'assistant'], true) || !is_string($m['content'] ?? null)) fail(400, 'Bad message');
  $chars += strlen($m['content']);
}
if ($chars > MAX_CHARS) fail(413, 'That conversation is too long for the shared chat.');
$model = in_array($in['model'] ?? '', MODELS, true) ? $in['model'] : DEFAULT_MODEL;
$body = [
  'model' => $model,
  'messages' => array_map(fn($m) => ['role' => $m['role'], 'content' => $m['content']], $msgs),
  'max_tokens' => min(MAX_TOKENS, max(50, (int)($in['max_tokens'] ?? 400))),
  'stream' => true,
  // no hidden thinking: it would eat the short reply budget and leave students with empty answers
  'reasoning' => ['enabled' => false],
];
if (!empty($in['web'])) $body['plugins'] = [['id' => 'web', 'max_results' => 3]];

// ---- rate limits: salted hash of the visitor's IP, no raw IPs kept ----
try {
  $db = new PDO("sqlite:$conf/ratelimit.sqlite");
  $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $db->exec('CREATE TABLE IF NOT EXISTS hits (who TEXT, t INTEGER)');
  $db->exec('CREATE INDEX IF NOT EXISTS hits_t ON hits (t)');
  $now = time();
  $db->prepare('DELETE FROM hits WHERE t < ?')->execute([$now - 86400]);
  $salt = @file_get_contents("$conf/salt") ?: '';
  if ($salt === '') { $salt = bin2hex(random_bytes(16)); file_put_contents("$conf/salt", $salt); }
  $who = hash('sha256', $salt . ($_SERVER['REMOTE_ADDR'] ?? '?'));
  $count = function ($sql, $args) use ($db) { $s = $db->prepare($sql); $s->execute($args); return (int)$s->fetchColumn(); };
  if ($count('SELECT COUNT(*) FROM hits WHERE t >= ?', [$now - 86400]) >= ALL_PER_DAY) fail(429, 'The shared chat is resting for today. Try again tomorrow!');
  if ($count('SELECT COUNT(*) FROM hits WHERE who = ? AND t >= ?', [$who, $now - 3600]) >= PER_HOUR) fail(429, "You've chatted a lot this hour. Take a break and come back soon!");
  if ($count('SELECT COUNT(*) FROM hits WHERE who = ? AND t >= ?', [$who, $now - 86400]) >= PER_DAY) fail(429, "That's all the chatting for today. Come back tomorrow!");
  $db->prepare('INSERT INTO hits VALUES (?, ?)')->execute([$who, $now]);
} catch (Throwable $e) {
  fail(503, 'The shared chat is busy. Try again in a moment.');
}

// ---- stream the reply straight through ----
@ini_set('zlib.output_compression', '0');
while (ob_get_level()) ob_end_flush();
header('Content-Type: text/event-stream');
header('Cache-Control: no-cache');
header('X-Accel-Buffering: no');
$ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode($body),
  CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Content-Type: application/json',
                         'HTTP-Referer: https://cryomics.org/manitoba-micro/', 'X-Title: Manitoba Micro'],
  CURLOPT_TIMEOUT => 120,
  CURLOPT_WRITEFUNCTION => function ($ch, $chunk) {
    static $first = true;
    if ($first) {
      $first = false;
      $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
      if ($code >= 400) http_response_code($code === 401 || $code === 402 ? 503 : $code);
    }
    echo $chunk; flush();
    return strlen($chunk);
  },
]);
curl_exec($ch);
if (curl_errno($ch)) echo "data: {\"error\":\"relay connection failed\"}\n\n";
curl_close($ch);
