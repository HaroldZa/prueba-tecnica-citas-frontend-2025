<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <title>Calendario externo</title>
    @vite(['resources/js/app.css','resources/js/external.js'])
  </head>
  <body class="bg-slate-50">
    <div id="external"
         data-type="{{ request()->query('type','pro') }}"
         data-id="{{ request()->query('id','pro1') }}">
    </div>
  </body>
</html>
