# RUPA'SMALL Cinema

This workspace now contains a local full-stack cinema booking flow.

## Run it locally

From this folder:

```powershell
npm start
```

Then open:

- `http://localhost:3000/` — public cinema site
- `http://localhost:3000/admin` — admin control panel
- `http://localhost:3000/admin-login` — admin sign-in

The server uses Node's built-in HTTP module and stores the local development database in `data/db.json`. It does not require npm dependencies.

## Included flows

- Movies, screens, showtimes, and seat inventory are served by the local API.
- Customers choose a screen, date, showtime, and individual seats.
- Seats are held while a pending booking is completed, then marked confirmed after the demo payment step.
- Customers receive a booking reference in the confirmation screen.
- Admins can add/edit/remove movies, publish/remove showtimes, review bookings, and see seat availability per screen.

The local admin defaults to `admin` / `cinema-admin`; set `ADMIN_USERNAME` and `ADMIN_PASSWORD` before deployment. The payment step is deliberately a local demo adapter. Real M-Pesa/card credentials and a payment provider still need to be connected before accepting real money.

`Dockerfile`, `render.yaml`, and `.env.example` are included for the deployment phase. The JSON database is suitable for local development only; production should use a managed database or persistent disk.
