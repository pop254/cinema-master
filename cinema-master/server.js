const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URL } = require("url");

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "cinema-admin";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map();

const times = ["13:00", "16:15", "19:30", "21:45"];
const movieSeeds = [
  ["By Any Means", "Action", "16+", 100, false, "images/d785c5f092d9dc495c24e924dd1ad45f.jpg", true, false, ""],
  ["Spider-Man: Brand New Day", "Superhero", "PG", 144, false, "images/cc70e1c36c6f8d8c278b5aee1f2c0ff5.jpg", true, false, ""],
  ["Coyote vs Acme", "Family / Comedy", "PG", 103, false, "images/5ae8ccc7b81b3d78bdf1ef7edd196605.jpg", true, false, ""],
  ["Moana (Live Action)", "Adventure", "PG", 120, false, "images/834ff4d6e1030234fc64dd5cfb2adc8c.jpg", true, false, ""],
  ["Practical Magic 2", "Comedy", "PG", 130, false, "images/d6a508cecb405d4ec56ab83db99a9ce4.jpg", true, false, ""],
  ["Runner", "Thriller", "16+", 110, false, "images/a552d826a5629d7d6f89dabfdd5212df.jpg", true, false, ""],
  ["Dune: Part Three", "Sci-Fi", "16+", 100, true, "images/5b80db5c8c88af96c6c8f3d381923b7b.jpg", true, false, ""],
  ["East West Love", "Romance", "TBC", 100, false, "images/ad25b629fa6715d007e49b533b3b5b59.jpg", true, false, ""],
  ["The Odyssey", "Epic / Adventure", "16+", 185, false, "images/032322a6e329894c39e3e7224bc78aa0.jpg", true, false, ""],
  ["Resident Evil", "Horror", "18+", 90, true, "images/226354a6a329f872ab001d795672e2bc.jpg", true, false, ""],
  ["Avengers: Endgame Encore", "Superhero", "PG", 185, true, "images/90c16dc0118c71cc2b33bc479f911d2b.jpg", true, false, ""],
  ["Digger", "Drama", "TBC", 105, false, "images/e09021748dcfe2108176ef93d9a85006.jpg", false, true, "2 Oct"],
  ["Street Fighter", "Action", "TBC", 115, false, "images/26f45b32202ad32cdd6c4a658429f3bd5.jpg", false, true, "16 Oct"],
  ["Clayface", "Horror", "TBC", 120, false, "images/474327bb8b2d2d417e9d5c395c9d6dd5.jpg", false, true, "23 Oct"],
  ["The Cat in the Hat", "Family", "TBC", 95, false, "images/0f5713d9a22659f4ae5a3094af215bb2.jpg", false, true, "6 Nov"],
  ["The Hunger Games: Sunrise on the Reaping", "Sci-Fi", "TBC", 145, false, "images/f6c634a2ac5d5a82669c1ed5f426dc6c.jpg", false, true, "20 Nov"],
  ["Violent Night 2", "Action", "TBC", 110, false, "images/43335c452d51ca98ab43f276a454c44c.jpg", false, true, "4 Dec"],
  ["Zero A.D.", "Epic", "TBC", 130, false, "images/d585e62bc45d860070a3583a565c1bff.jpg", false, true, "11 Dec"],
  ["Avengers: Doomsday", "Superhero", "TBC", 150, true, "images/91f168d29854d15717761c64bf4b206a.jpg", false, true, "19 Dec"]
];

function id(prefix) {
  return prefix + "_" + crypto.randomBytes(5).toString("hex");
}

function dateISO(offset) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  now.setDate(now.getDate() + (offset || 0));
  return now.toISOString().slice(0, 10);
}

function makeLocations() {
  return [
    { id: "loc_grand", name: "The Grand", type: "Standard", capacity: 220, rows: 10, columns: 22 },
    { id: "loc_reel", name: "The Reel", type: "Standard", capacity: 180, rows: 9, columns: 20 },
    { id: "loc_vault", name: "The Vault", type: "Standard", capacity: 140, rows: 7, columns: 20 },
    { id: "loc_imax", name: "IMAX", type: "IMAX", capacity: 286, rows: 13, columns: 22 }
  ];
}

function makeDatabase() {
  const movies = movieSeeds.map((movie, index) => ({
    id: "mov_" + String(index + 1).padStart(3, "0"),
    title: movie[0], genre: movie[1], age_rating: movie[2], duration_minutes: movie[3],
    is_imax: movie[4], poster_url: movie[5], is_now_showing: movie[6],
    is_coming_soon: movie[7], release_label: movie[8]
  }));
  const locations = makeLocations();
  const showtimes = [];
  movies.filter((movie) => movie.is_now_showing).forEach((movie) => {
    for (let day = 0; day < 7; day += 1) {
      locations.forEach((location) => {
        times.forEach((startTime, timeIndex) => {
          showtimes.push({
            id: id("show"), movie_id: movie.id, location_id: location.id,
            date: dateISO(day), start_time: startTime,
            price_kes: movie.is_imax ? 950 : 650 + (timeIndex === 3 ? 100 : 0),
            status: "Published"
          });
        });
      });
    }
  });
  const findShow = (title, locationId, time) => {
    const movie = movies.find((item) => item.title === title);
    return showtimes.find((show) => show.movie_id === movie.id && show.location_id === locationId && show.start_time === time && show.date === dateISO(0));
  };
  const seededBookings = [
    ["Amina Wanjiku", "amina@example.com", "+254 711 234 567", "Dune: Part Three", "loc_imax", "19:30", ["F07", "F08"], "Confirmed", "M-Pesa"],
    ["Brian Otieno", "brian@example.com", "+254 722 555 018", "The Odyssey", "loc_grand", "16:15", ["C04", "C05", "C06"], "Confirmed", "Card"],
    ["Njeri Kamau", "njeri@example.com", "+254 734 220 881", "Resident Evil", "loc_reel", "21:45", ["D11", "D12"], "Pending", "M-Pesa"],
    ["Samuel Kiptoo", "samuel@example.com", "+254 701 900 442", "Spider-Man: Brand New Day", "loc_vault", "13:00", ["B08"], "Confirmed", "M-Pesa"]
  ].map((item) => {
    const show = findShow(item[3], item[4], item[5]);
    const total = show.price_kes * item[6].length;
    return {
      id: id("book"), reference: "RUPA-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      customer_name: item[0], email: item[1], phone: item[2], showtime_id: show.id,
      seat_ids: item[6], total_kes: total, status: item[7], payment_status: item[7] === "Confirmed" ? "Paid" : "Pending",
      payment_method: item[8], created_at: new Date().toISOString(), expires_at: null
    };
  });
  return { movies, locations, showtimes, bookings: seededBookings, payments: [] };
}

function ensureDatabase() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(makeDatabase(), null, 2));
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (error) {
    const fresh = makeDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(fresh, null, 2));
    return fresh;
  }
}

let db = ensureDatabase();
function saveDatabase() { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" });
  res.end(body);
}
function notFound(res, message) { json(res, 404, { error: message || "Not found" }); }
function cookies(req){
  return String(req.headers.cookie || "").split(";").reduce((result, pair) => {
    const parts = pair.trim().split("=");
    if(parts[0]) result[parts[0]] = decodeURIComponent(parts.slice(1).join("="));
    return result;
  }, {});
}
function currentAdmin(req){
  const token = cookies(req).cinema_session;
  const session = token && sessions.get(token);
  if(!session || session.expiresAt < Date.now()){
    if(token) sessions.delete(token);
    return null;
  }
  return session;
}
function requireAdmin(req, res){
  if(currentAdmin(req)) return true;
  json(res, 401, { error: "Admin login required" });
  return false;
}
function sessionCookie(token){
  return "cinema_session=" + encodeURIComponent(token) + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" + Math.floor(SESSION_TTL_MS / 1000);
}
function expiredSessionCookie(){ return "cinema_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"; }
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk; if (body.length > 1e6) req.destroy(); });
    req.on("end", () => { try { resolve(body ? JSON.parse(body) : {}); } catch (error) { reject(new Error("Request body must be valid JSON")); } });
    req.on("error", reject);
  });
}
function movieView(movie) {
  return { ...movie, is_imax: Boolean(movie.is_imax), is_now_showing: Boolean(movie.is_now_showing), is_coming_soon: Boolean(movie.is_coming_soon) };
}
function showView(show) {
  const movie = db.movies.find((item) => item.id === show.movie_id);
  const location = db.locations.find((item) => item.id === show.location_id);
  return { ...show, movie_title: movie ? movie.title : "Unknown movie", location_name: location ? location.name : "Unknown screen" };
}
function bookingActive(booking) {
  if (booking.status === "Cancelled") return false;
  if (booking.status === "Pending" && booking.expires_at && new Date(booking.expires_at) < new Date()) return false;
  return true;
}
function bookedSeats(showtimeId) {
  const result = new Set();
  db.bookings.filter((booking) => booking.showtime_id === showtimeId && bookingActive(booking)).forEach((booking) => booking.seat_ids.forEach((seat) => result.add(seat)));
  return result;
}
function seatsForShowtime(show) {
  const location = db.locations.find((item) => item.id === show.location_id);
  const booked = bookedSeats(show.id);
  const seats = [];
  for (let row = 0; row < location.rows; row += 1) {
    for (let column = 1; column <= location.columns; column += 1) {
      const seatId = String.fromCharCode(65 + row) + String(column).padStart(2, "0");
      seats.push({ id: seatId, row: String.fromCharCode(65 + row), number: column, status: booked.has(seatId) ? "booked" : "available" });
    }
  }
  return seats;
}
function locationSummary(location) {
  const reserved = db.bookings.filter((booking) => bookingActive(booking)).reduce((total, booking) => {
    const show = db.showtimes.find((item) => item.id === booking.showtime_id);
    return total + (show && show.location_id === location.id ? booking.seat_ids.length : 0);
  }, 0);
  return { ...location, reserved, available: Math.max(0, location.capacity - reserved), load_percent: Math.round((reserved / location.capacity) * 100) };
}
function enrichedBooking(booking) {
  const show = db.showtimes.find((item) => item.id === booking.showtime_id);
  const movie = show && db.movies.find((item) => item.id === show.movie_id);
  const location = show && db.locations.find((item) => item.id === show.location_id);
  return { ...booking, movie_title: movie ? movie.title : "Unknown movie", location_name: location ? location.name : "Unknown screen", show_date: show ? show.date : "", start_time: show ? show.start_time : "" };
}
function durationMinutes(runtime) {
  const match = String(runtime || "").match(/(?:(\d+)h)?\s*(?:(\d+)m)?/i);
  if (!match || (!match[1] && !match[2])) return 100;
  return (Number(match[1] || 0) * 60) + Number(match[2] || 0);
}
function normaliseMovie(input, old) {
  const status = input.status || (old && old.is_coming_soon ? "soon" : "showing");
  return {
    id: old ? old.id : id("mov"), title: String(input.title || (old && old.title) || "Untitled movie").trim(),
    genre: String(input.genre || (old && old.genre) || "Drama").trim(), age_rating: String(input.rating || input.age_rating || (old && old.age_rating) || "TBC").trim(),
    duration_minutes: Number(input.duration_minutes) || durationMinutes(input.runtime || (old && old.duration_minutes)),
    is_imax: Boolean(input.imax !== undefined ? input.imax : input.is_imax), poster_url: String(input.poster || input.poster_url || (old && old.poster_url) || "").trim(),
    is_now_showing: status === "showing", is_coming_soon: status === "soon", release_label: String(input.releaseLabel || input.release_label || (old && old.release_label) || "").trim()
  };
}
function sendStatic(req, res, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname === "/admin" ? "/admin.html" : pathname === "/admin-login" ? "/admin-login.html" : pathname;
  const filePath = path.resolve(ROOT, "." + requested);
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return notFound(res, "File not found");
  const ext = path.extname(filePath).toLowerCase();
  const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".ico": "image/x-icon" }[ext] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": mime });
  fs.createReadStream(filePath).pipe(res);
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" }); return res.end(); }
  if (req.method === "POST" && pathname === "/api/admin/login") {
    const body = await parseBody(req);
    if(String(body.username || "") !== ADMIN_USERNAME || String(body.password || "") !== ADMIN_PASSWORD) return json(res, 401, { error: "Incorrect admin username or password" });
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, { username: ADMIN_USERNAME, expiresAt: Date.now() + SESSION_TTL_MS });
    res.setHeader("Set-Cookie", sessionCookie(token));
    return json(res, 200, { ok: true, username: ADMIN_USERNAME });
  }
  if (req.method === "GET" && pathname === "/api/admin/session") {
    const session = currentAdmin(req);
    if(!session) return json(res, 401, { authenticated: false });
    return json(res, 200, { authenticated: true, username: session.username });
  }
  if (req.method === "POST" && pathname === "/api/admin/logout") {
    const token = cookies(req).cinema_session;
    if(token) sessions.delete(token);
    res.setHeader("Set-Cookie", expiredSessionCookie());
    return json(res, 200, { ok: true });
  }
  if (req.method === "GET" && pathname === "/api/catalog") return json(res, 200, { movies: db.movies.map(movieView), locations: db.locations, dates: Array.from({ length: 7 }, (_, index) => dateISO(index)) });
  if (req.method === "GET" && pathname === "/api/movies") return json(res, 200, { movies: db.movies.map(movieView) });
  if (req.method === "POST" && pathname === "/api/movies") { if(!requireAdmin(req,res)) return; const body = await parseBody(req); const movie = normaliseMovie(body); db.movies.push(movie); saveDatabase(); return json(res, 201, { movie: movieView(movie) }); }
  if ((req.method === "PATCH" || req.method === "PUT") && pathname.startsWith("/api/movies/")) { if(!requireAdmin(req,res)) return; const movie = db.movies.find((item) => item.id === pathname.split("/").pop()); if (!movie) return notFound(res, "Movie not found"); const body = await parseBody(req); Object.assign(movie, normaliseMovie(body, movie)); saveDatabase(); return json(res, 200, { movie: movieView(movie) }); }
  if (req.method === "DELETE" && pathname.startsWith("/api/movies/")) { if(!requireAdmin(req,res)) return; const movieId = pathname.split("/").pop(); const index = db.movies.findIndex((item) => item.id === movieId); if (index < 0) return notFound(res, "Movie not found"); db.movies.splice(index, 1); db.showtimes = db.showtimes.filter((show) => show.movie_id !== movieId); saveDatabase(); return json(res, 200, { ok: true }); }
  if (req.method === "GET" && pathname === "/api/locations") return json(res, 200, { locations: db.locations.map(locationSummary) });
  if (req.method === "GET" && pathname === "/api/showtimes") {
    let shows = db.showtimes.slice();
    if (url.searchParams.get("movie_id")) shows = shows.filter((show) => show.movie_id === url.searchParams.get("movie_id"));
    if (url.searchParams.get("location_id")) shows = shows.filter((show) => show.location_id === url.searchParams.get("location_id"));
    if (url.searchParams.get("date")) shows = shows.filter((show) => show.date === url.searchParams.get("date"));
    return json(res, 200, { showtimes: shows.map(showView) });
  }
  if (req.method === "POST" && pathname === "/api/showtimes") { if(!requireAdmin(req,res)) return; const body = await parseBody(req); if (!db.movies.some((item) => item.id === body.movie_id) || !db.locations.some((item) => item.id === body.location_id)) return json(res, 400, { error: "Choose a valid movie and screen" }); const duplicate = db.showtimes.find((show) => show.location_id === body.location_id && show.date === body.date && show.start_time === body.start_time); if (duplicate) return json(res, 409, { error: "That screen already has a show at this time" }); const show = { id: id("show"), movie_id: body.movie_id, location_id: body.location_id, date: body.date, start_time: body.start_time, price_kes: Number(body.price_kes) || 650, status: "Published" }; db.showtimes.push(show); saveDatabase(); return json(res, 201, { showtime: showView(show) }); }
  if (req.method === "DELETE" && pathname.startsWith("/api/showtimes/")) { if(!requireAdmin(req,res)) return; const showId = pathname.split("/").pop(); const index = db.showtimes.findIndex((show) => show.id === showId); if (index < 0) return notFound(res, "Showtime not found"); db.showtimes.splice(index, 1); saveDatabase(); return json(res, 200, { ok: true }); }
  if (req.method === "GET" && pathname.startsWith("/api/showtimes/") && pathname.endsWith("/seats")) { const showId = pathname.split("/")[3]; const show = db.showtimes.find((item) => item.id === showId); if (!show) return notFound(res, "Showtime not found"); return json(res, 200, { showtime: showView(show), seats: seatsForShowtime(show) }); }
  if (req.method === "GET" && pathname === "/api/bookings") { if(!requireAdmin(req,res)) return; return json(res, 200, { bookings: db.bookings.map(enrichedBooking).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) }); }
  if (req.method === "POST" && pathname === "/api/bookings") {
    const body = await parseBody(req); const show = db.showtimes.find((item) => item.id === body.showtime_id); const seats = Array.isArray(body.seat_ids) ? body.seat_ids : [];
    if (!show || !body.customer || !body.customer.name || !body.customer.email || !seats.length || seats.length > 8) return json(res, 400, { error: "Choose a showtime, up to 8 seats, and enter your contact details" });
    const validSeatIds = new Set(seatsForShowtime(show).map((seat) => seat.id)); if (seats.some((seat) => !validSeatIds.has(seat)) || new Set(seats).size !== seats.length) return json(res, 400, { error: "One or more selected seats are not valid" });
    const taken = bookedSeats(show.id); if (seats.some((seat) => taken.has(seat))) return json(res, 409, { error: "One or more seats were just booked. Please choose again." });
    const booking = { id: id("book"), reference: "RUPA-" + Math.random().toString(36).slice(2, 8).toUpperCase(), customer_name: String(body.customer.name).trim(), email: String(body.customer.email).trim(), phone: String(body.customer.phone || "").trim(), showtime_id: show.id, seat_ids: seats, total_kes: show.price_kes * seats.length, status: "Pending", payment_status: "Pending", payment_method: String(body.payment_method || "Demo checkout"), created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString() };
    db.bookings.push(booking); saveDatabase(); return json(res, 201, { booking: enrichedBooking(booking) });
  }
  if (req.method === "POST" && pathname === "/api/payments/checkout") { const body = await parseBody(req); const booking = db.bookings.find((item) => item.id === body.booking_id); if (!booking) return notFound(res, "Booking not found"); booking.payment_method = body.payment_method || booking.payment_method; booking.payment_status = "Paid"; booking.status = "Confirmed"; booking.expires_at = null; const payment = { id: id("pay"), booking_id: booking.id, provider: booking.payment_method, amount_kes: booking.total_kes, status: "Paid", created_at: new Date().toISOString() }; db.payments.push(payment); saveDatabase(); return json(res, 200, { payment, booking: enrichedBooking(booking) }); }
  if (req.method === "DELETE" && pathname.startsWith("/api/bookings/")) { if(!requireAdmin(req,res)) return; const bookingId = pathname.split("/").pop(); const index = db.bookings.findIndex((item) => item.id === bookingId); if (index < 0) return notFound(res, "Booking not found"); db.bookings.splice(index, 1); db.payments = db.payments.filter((payment) => payment.booking_id !== bookingId); saveDatabase(); return json(res, 200, { ok: true }); }
  if (req.method === "GET" && pathname.startsWith("/api/bookings/")) { const booking = db.bookings.find((item) => item.reference === pathname.split("/").pop() || item.id === pathname.split("/").pop()); if (!booking) return notFound(res, "Booking not found"); return json(res, 200, { booking: enrichedBooking(booking) }); }
  if (req.method === "PATCH" && pathname.startsWith("/api/bookings/") && pathname.endsWith("/status")) { if(!requireAdmin(req,res)) return; const bookingId = pathname.split("/")[3]; const booking = db.bookings.find((item) => item.id === bookingId); if (!booking) return notFound(res, "Booking not found"); const body = await parseBody(req); if (!["Confirmed", "Pending", "Cancelled"].includes(body.status)) return json(res, 400, { error: "Invalid booking status" }); booking.status = body.status; saveDatabase(); return json(res, 200, { booking: enrichedBooking(booking) }); }
  if (req.method === "GET" && pathname === "/api/admin/overview") {
    if(!requireAdmin(req,res)) return;
    const activeBookings = db.bookings.filter(bookingActive); const locations = db.locations.map(locationSummary); return json(res, 200, { stats: { showing: db.movies.filter((movie) => movie.is_now_showing).length, coming: db.movies.filter((movie) => movie.is_coming_soon).length, bookings: activeBookings.length, available: locations.reduce((total, location) => total + location.available, 0) }, locations, recentBookings: db.bookings.map(enrichedBooking).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 8) });
  }
  return notFound(res, "API route not found");
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) await handleApi(req, res, url);
    else if (req.method === "GET") sendStatic(req, res, url.pathname);
    else json(res, 405, { error: "Method not allowed" });
  } catch (error) {
    console.error(error);
    json(res, 500, { error: error.message || "Server error" });
  }
});

server.listen(PORT, () => console.log("RUPA'SMALL cinema running at http://localhost:" + PORT));
