<?php
/* Site root URL path, worked out from where this folder lives.
   '/' when the site is at the domain root, '/folder/' if it is in a subfolder. */
if (!isset($B)) {
  $root = str_replace('\\', '/', realpath(__DIR__ . '/..'));
  $doc  = str_replace('\\', '/', realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: '');
  $B = ($doc !== '' && strpos($root, $doc) === 0) ? rtrim(substr($root, strlen($doc)), '/') . '/' : '/';
  if ($B === '' || $B[0] !== '/') $B = '/' . ltrim($B, '/');
}
/* Prints aria-current="page" when the current URL is inside $section (e.g. 'pricing/'). */
if (!function_exists('cur')) {
  function cur($section) {
    global $B;
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    if (strpos($path, $B . $section) === 0) echo ' aria-current="page"';
  }
}
