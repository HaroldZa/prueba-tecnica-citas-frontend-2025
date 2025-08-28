<!doctype html>
<html>
  <body style="font-family: ui-sans-serif,system-ui; line-height:1.5;">
    @php
      $toName   = $role === 'professional' ? $data['professional_name'] : $data['patient_name'];
      $withName = $role === 'professional' ? $data['patient_name']      : $data['professional_name'];
      $isCreated = $mode === 'created';

      if ($role === 'professional') {
        $inicio = $data['start_local_pro'].' ('.$data['professional_tz'].')';
        $fin    = $data['end_local_pro'].' ('.$data['professional_tz'].')';
      } else {
        $inicio = $data['start_local_patient'].' ('.$data['patient_tz'].')';
        $fin    = $data['end_local_patient'].' ('.$data['patient_tz'].')';
      }
    @endphp

    <h2 style="margin:0 0 10px 0;">{{ $isCreated ? 'Confirmación de cita' : 'Cita cancelada' }}</h2>
    <p style="margin:0 0 8px 0;">Hola {{ $toName }},</p>

    @if($isCreated)
      <p style="margin:0 0 8px 0;">Se ha programado una nueva cita.</p>
    @else
      <p style="margin:0 0 8px 0;">Tu cita ha sido cancelada.</p>
    @endif

    <ul style="margin:0 0 12px 16px; padding:0;">
      <li><strong>Con:</strong> {{ $withName }}</li>
      <li><strong>Inicio:</strong> {{ $inicio }}</li>
      <li><strong>Fin:</strong> {{ $fin }}</li>
     {{--  <li><strong>ID:</strong> {{ $data['appointment_id'] }}</li> --}}
    </ul>

    <p style="color:#64748b;margin:0;">(Correo de demostración — Mailtrap)</p>
  </body>
</html>