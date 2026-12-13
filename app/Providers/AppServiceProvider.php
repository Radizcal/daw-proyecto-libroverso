<?php

namespace App\Providers;

use Illuminate\Foundation\Http\Events\RequestHandled;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\ServiceProvider;
use Illuminate\Routing\Events\RouteMatched;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        error_log('DIAGNOSTICO PHP: AppServiceProvider boot ejecutado');

        Event::listen(RouteMatched::class, function (RouteMatched $event) {
            if ($event->request->is('sanctum/csrf-cookie')) {
                Log::warning('DIAGNOSTICO CSRF: ruta encontrada', [
                    'action' => $event->route->getActionName(),
                    'middleware' => $event->route->gatherMiddleware(),
                ]);
            }
        });

        Event::listen(RequestHandled::class, function (RequestHandled $event) {
            if ($event->request->is('sanctum/csrf-cookie')) {
                Log::warning('DIAGNOSTICO CSRF: respuesta', [
                    'status' => $event->response->getStatusCode(),
                    'content_type' => $event->response->headers->get('Content-Type'),
                    'set_cookie' => $event->response->headers->has('Set-Cookie'),
                ]);
            }
        });
    }
}

