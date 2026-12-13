<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';

$app->handleRequest(Request::capture());
error_log('DIAGNOSTICO FINAL PHP: estado='.http_response_code());
error_log('DIAGNOSTICO FINAL PHP: cabeceras='.json_encode(headers_list()));

$archivo = '';
$linea = 0;
$enviadas = headers_sent($archivo, $linea);
error_log('DIAGNOSTICO FINAL PHP: headers_sent='.($enviadas ? 'sí' : 'no').' archivo='.$archivo.' linea='.$linea);
