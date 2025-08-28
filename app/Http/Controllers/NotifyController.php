<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\AppointmentMail;
use Carbon\Carbon;

class NotifyController extends Controller
{
    public function created(Request $req)
    {
        $data = $this->validatePayload($req);
        $data = $this->withLocalizedDates($data);

        Mail::to($data['patient_email'])->send(new AppointmentMail($data, 'created', 'patient'));
        Mail::to($data['professional_email'])->send(new AppointmentMail($data, 'created', 'professional'));

        return response()->json(['ok' => true]);
    }

    public function canceled(Request $req)
    {
        $data = $this->validatePayload($req);
        $data = $this->withLocalizedDates($data);

        Mail::to($data['patient_email'])->send(new AppointmentMail($data, 'canceled', 'patient'));
        Mail::to($data['professional_email'])->send(new AppointmentMail($data, 'canceled', 'professional'));

        return response()->json(['ok' => true]);
    }

    private function validatePayload(Request $req): array
    {
        return $req->validate([
            'appointment_id'      => 'required|string',
            'patient_name'        => 'required|string',
            'patient_email'       => 'required|email',
            'patient_tz'          => 'nullable|string',        
            'professional_name'   => 'required|string',
            'professional_email'  => 'required|email',
            'professional_tz'     => 'nullable|string',        
            'start_utc'           => 'required|string',        
            'end_utc'             => 'required|string',        
        ]);
    }

    private function withLocalizedDates(array $data): array
    {
        $startUtc = Carbon::parse($data['start_utc'])->utc();
        $endUtc   = Carbon::parse($data['end_utc'])->utc();

        $patTZ = $data['patient_tz'] ?? 'UTC';
        $proTZ = $data['professional_tz'] ?? 'UTC';

        $fmt = 'DD MMM YYYY HH:mm'; 
        $data['start_local_patient'] = $startUtc->clone()->setTimezone($patTZ)->locale('es')->isoFormat($fmt);
        $data['end_local_patient']   = $endUtc->clone()->setTimezone($patTZ)->locale('es')->isoFormat($fmt);
        $data['start_local_pro']     = $startUtc->clone()->setTimezone($proTZ)->locale('es')->isoFormat($fmt);
        $data['end_local_pro']       = $endUtc->clone()->setTimezone($proTZ)->locale('es')->isoFormat($fmt);

        $data['patient_tz']      = $patTZ;
        $data['professional_tz'] = $proTZ;

        return $data;
    }
}
