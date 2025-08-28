<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class AppointmentMail extends Mailable
{
    use Queueable, SerializesModels;

    public array $data;        // payload
    public string $mode;       // 'created' | 'canceled'
    public string $role;       // 'patient' | 'professional'

    public function __construct(array $data, string $mode, string $role)
    {
        $this->data = $data;
        $this->mode = $mode;
        $this->role = $role;
    }

    public function build()
    {
        $subjectPrefix = $this->role === 'professional' ? '[PRO]' : '[PAT]';
        $subjectAction = $this->mode === 'created' ? 'Nueva cita' : 'Cancelación de cita';

        return $this->subject("{$subjectPrefix} {$subjectAction}")
            ->view('emails.appointment');
    }
}
