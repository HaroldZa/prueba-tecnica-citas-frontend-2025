<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{{ config('app.name', 'Panel de Citas') }}</title>
    @vite('resources/js/app.js')
  </head>
  <body class="min-h-screen bg-slate-50 text-slate-700">
    <div id="app"></div>
  </body>
</html>