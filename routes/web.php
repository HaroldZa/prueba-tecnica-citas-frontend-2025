<?php

use App\Http\Controllers\IcsController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('appointments'));
Route::view('/external', 'external')->name('external');