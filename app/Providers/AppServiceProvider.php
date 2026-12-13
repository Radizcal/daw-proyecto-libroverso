<?php

namespace App\Providers;

use Illuminate\Foundation\Http\Events\RequestHandled;
use Illuminate\Support\Facades\Event;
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
                error_log('DIAGNOSTICO CSRF: ruta encontrada. Acción: '.$event->route->getActionName());
            }
        });

        Event::listen(RequestHandled::class, function (RequestHandled $event) {
            if ($event->request->is('sanctum/csrf-cookie')) {
                error_log('DIAGNOSTICO CSRF: respuesta. Estado: '.$event->response->getStatusCode());
                error_log('DIAGNOSTICO CSRF: Content-Type: '.($event->response->headers->get('Content-Type') ?? 'ninguno'));
                error_log('DIAGNOSTICO CSRF: Set-Cookie: '.($event->response->headers->has('Set-Cookie') ? 'sí' : 'no'));
            }
        });
    }
}