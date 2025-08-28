# Panel de Citas para Profesionales de la Salud (Vue 3 + Laravel)

Dashboard para visualizar, crear y cancelar citas con:
- **API simulada** (LocalStorage)
- **Calendarios externos simulados** (profesional y paciente)
- **Zonas horarias** por usuario (Luxon)
- **Mailtrap** para correos de confirmación/cancelación
- **Exportación .ics** (todas las citas)
- **UI responsive** (Tailwind + diseño tipo dashboard)

> Toda la lógica de negocio de citas está en **frontend (Vue 3 / Pinia)**. Laravel se usa para montar Blade/Vite y **enviar correos** (Mailtrap).

---

## 🧱 Stack
- **Laravel** 11 + Blade + Vite
- **Vue 3** (Composition API) + **Pinia**
- **Tailwind CSS** 4
- **Luxon** (front) / **Carbon** (back) para fechas/TZ
- **Mailtrap** para SMTP sandbox

---

## 🚀 Funcionalidades
- **Dashboard** con métricas (Pacientes, Citas totales, Agendadas, Canceladas, Próxima cita)
- **Listado de Pacientes** + **Listado de Citas** con paginación (5 por página) y filtro *Agendadas*
- **Calendario mensual** (crear cita con `+` y ver detalle al hacer click)
- **Validaciones**:
  - No crear en el pasado
  - Sin superposición de citas
- **Calendarios externos simulados**:
  - Vista externa del profesional: `/external?type=pro&id=pro1`
  - Vista externa de cada paciente (desde el listado)
  - Se sincronizan automáticamente (guardados en `localStorage`: `cal:pro:*` y `cal:pat:*`)
- **Correos (Mailtrap)**:
  - Al **crear**: correo a paciente y profesional
  - Al **cancelar**: correo a paciente y profesional
  - Fechas **locales al destinatario** (con su `TZ`)
- **Exportación iCal (.ics)**:
  - Botón en Topbar: descarga un `.ics` con **todas** las citas no canceladas (TZ del profesional)

---

## 🛠️ Requisitos
- PHP 8.2+
- Composer
- Node 20+
- (Sin base de datos, todo es LocalStorage)

---

## ⚙️ Instalación local
```bash
# 1) Dependencias
composer install
npm install

# 2) Variables de entorno
cp .env.example .env
php artisan key:generate