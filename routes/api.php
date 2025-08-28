<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\NotifyController;

Route::post('/notify/appointment-created', [NotifyController::class, 'created']);
Route::post('/notify/appointment-canceled', [NotifyController::class, 'canceled']);