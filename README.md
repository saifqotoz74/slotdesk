# SlotDesk

Appointment booking for small clinics, salons and barbers. Pure HTML, CSS and JavaScript, no build step. Open `index.html`.

- Clients pick a service, a day and a free time slot, then leave name and phone.
- Slots are computed from the service length, so bookings can never overlap. Past times today are blocked.
- Owner dashboard: upcoming bookings, cancel, add services, set opening hours and closed days.
- English and Arabic (RTL) toggle.
- Data is stored in the browser (`localStorage`). A backend (Supabase or Firebase) is the next step for real use, and the data layer is isolated in `app.js` for that.

A demo/portfolio project.
