(function(){
  "use strict";

  var API_BASE = window.location.protocol === "file:" ? "http://localhost:3000/api" : "/api";
  var state = { movies: [], bookings: [], locations: [], showtimes: [] };
  var currentSection = "overview";
  var toastTimer;

  function escapeHtml(value){
    return String(value == null ? "" : value)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
      .replace(/\"/g,"&quot;").replace(/'/g,"&#039;");
  }

  function money(value){ return "KES " + Number(value || 0).toLocaleString("en-KE"); }

  function dateLabel(value){
    if(!value){ return "—"; }
    var date = new Date(value + (value.length === 10 ? "T12:00:00" : ""));
    return isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB", {day:"2-digit", month:"short", year:"numeric"});
  }

  function formatRuntime(minutes){
    var hours = Math.floor(Number(minutes || 0) / 60);
    var mins = Number(minutes || 0) % 60;
    return hours + "h" + (mins ? " " + String(mins).padStart(2,"0") + "m" : "");
  }

  function statusClass(status){ return String(status || "").toLowerCase(); }

  function request(path, options){
    return fetch(API_BASE + path, Object.assign({headers:{"Content-Type":"application/json"}}, options || {}))
      .then(function(response){
        return response.json().catch(function(){ return {}; }).then(function(body){
          if(!response.ok){ throw new Error(body.error || "The request could not be completed"); }
          return body;
        });
      });
  }

  function showToast(message, error){
    var toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.toggle("error", Boolean(error));
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 3200);
  }

  function setSection(section){
    currentSection = section;
    document.querySelectorAll(".page-section").forEach(function(page){
      page.hidden = page.getAttribute("data-page") !== section;
      page.classList.toggle("active", page.getAttribute("data-page") === section);
    });
    document.querySelectorAll(".nav-item").forEach(function(item){ item.classList.toggle("active", item.getAttribute("data-section") === section); });
    var titles = {overview:"Overview", movies:"Movies", showtimes:"Showtimes", bookings:"Bookings", seats:"Seats & screens"};
    document.getElementById("sectionTitle").textContent = titles[section] || "Overview";
    document.getElementById("sidebar").classList.remove("open");
    if(window.history && window.history.replaceState){ window.history.replaceState(null, "", "#" + section); }
  }

  function renderStats(){
    var showing = state.movies.filter(function(movie){ return movie.is_now_showing; }).length;
    var coming = state.movies.filter(function(movie){ return movie.is_coming_soon; }).length;
    var available = state.locations.reduce(function(total, location){ return total + Number(location.available || 0); }, 0);
    var activeBookings = state.bookings.filter(function(booking){ return booking.status !== "Cancelled"; }).length;
    document.getElementById("statShowing").textContent = showing;
    document.getElementById("statComing").textContent = coming;
    document.getElementById("statAvailable").textContent = available.toLocaleString("en-KE");
    document.getElementById("statBookings").textContent = activeBookings;
    document.getElementById("bookingTotal").textContent = state.bookings.length;
  }

  function bookingRow(booking){
    return "<tr>"+
      "<td><div class=\"guest-cell\"><strong>"+escapeHtml(booking.customer_name)+"</strong><small>"+escapeHtml(booking.reference)+"</small></div></td>"+
      "<td>"+escapeHtml(booking.movie_title)+"</td>"+
      "<td>"+escapeHtml(booking.start_time || "—")+"<small class=\"cell-note\">"+escapeHtml(booking.location_name)+"</small></td>"+
      "<td>"+escapeHtml((booking.seat_ids || []).join(", "))+"</td>"+
      "<td><span class=\"status-badge "+statusClass(booking.status)+"\">"+escapeHtml(booking.status)+"</span></td>"+
      "</tr>";
  }

  function renderOverview(){
    document.getElementById("recentBookingsBody").innerHTML = state.bookings.length ? state.bookings.slice(0,5).map(bookingRow).join("") : "<tr><td colspan=\"5\" class=\"empty-row\">No bookings yet.</td></tr>";
    document.getElementById("overviewSeats").innerHTML = state.locations.map(function(location){
      var load = Math.min(100, Number(location.load_percent || 0));
      return "<div class=\"mini-seat-row\"><span class=\"mini-seat-name\">"+escapeHtml(location.name)+"</span><span class=\"mini-seat-value\">"+Number(location.available || 0)+"</span><span class=\"mini-seat-bar\"><span style=\"width:"+load+"%\"></span></span><span class=\"mini-seat-note\">available of "+Number(location.capacity || 0)+"</span></div>";
    }).join("");
  }

  function renderMovies(){
    var search = (document.getElementById("movieSearch").value || "").toLowerCase().trim();
    var filter = document.getElementById("movieFilter").value;
    var filtered = state.movies.filter(function(movie){
      var matchesSearch = !search || (movie.title + " " + movie.genre).toLowerCase().indexOf(search) !== -1;
      var matchesFilter = filter === "all" || (filter === "showing" && movie.is_now_showing) || (filter === "soon" && movie.is_coming_soon);
      return matchesSearch && matchesFilter;
    });
    document.getElementById("moviesBody").innerHTML = filtered.length ? filtered.map(function(movie){
      var status = movie.is_now_showing ? "Now showing" : "Coming soon";
      return "<tr>"+
        "<td><div class=\"movie-title-cell\"><div class=\"movie-thumb\">"+(movie.poster_url ? "<img src=\""+escapeHtml(movie.poster_url)+"\" alt=\"\">" : "")+"</div><div><strong>"+escapeHtml(movie.title)+"</strong><small>"+escapeHtml(movie.genre)+" · "+formatRuntime(movie.duration_minutes)+" · "+escapeHtml(movie.age_rating)+"</small></div></div></td>"+
        "<td><span class=\"status-badge "+(movie.is_now_showing ? "confirmed":"pending")+"\">"+status+"</span></td>"+
        "<td>"+escapeHtml(movie.release_label || (movie.is_now_showing ? "Now playing":"—"))+"</td>"+
        "<td><span class=\"format-tag "+(movie.is_imax ? "":"standard")+"\">"+(movie.is_imax ? "IMAX":"Standard")+"</span></td>"+
        "<td><div class=\"table-actions\"><button class=\"table-action\" data-movie-action=\"edit\" data-id=\""+escapeHtml(movie.id)+"\">Edit</button><button class=\"table-action remove\" data-movie-action=\"remove\" data-id=\""+escapeHtml(movie.id)+"\">Remove</button></div></td>"+
        "</tr>";
    }).join("") : "<tr><td colspan=\"5\" class=\"empty-row\">No movies match this filter.</td></tr>";
  }

  function renderBookings(){
    var search = (document.getElementById("bookingSearch").value || "").toLowerCase().trim();
    var filter = document.getElementById("bookingFilter").value;
    var filtered = state.bookings.filter(function(booking){
      var haystack = [booking.reference,booking.customer_name,booking.email,booking.movie_title,booking.location_name].join(" ").toLowerCase();
      return (!search || haystack.indexOf(search) !== -1) && (filter === "all" || booking.status === filter);
    });
    document.getElementById("bookingsBody").innerHTML = filtered.length ? filtered.map(function(booking){
      return "<tr><td><span class=\"booking-code\">"+escapeHtml(booking.reference)+"</span><small class=\"cell-note\">"+dateLabel(booking.created_at.slice(0,10))+"</small></td><td><div class=\"guest-cell\"><strong>"+escapeHtml(booking.customer_name)+"</strong><small>"+escapeHtml(booking.email)+"</small></div></td><td><strong>"+escapeHtml(booking.movie_title)+"</strong><small class=\"cell-note\">"+escapeHtml(booking.location_name)+"</small></td><td>"+escapeHtml(dateLabel(booking.show_date))+"<small class=\"cell-note\">"+escapeHtml(booking.start_time)+"</small></td><td>"+escapeHtml((booking.seat_ids || []).join(", "))+"<small class=\"cell-note\">"+money(booking.total_kes)+"</small></td><td><span class=\"status-badge "+statusClass(booking.status)+"\">"+escapeHtml(booking.status)+"</span></td></tr>";
    }).join("") : "<tr><td colspan=\"6\" class=\"empty-row\">No bookings match this filter.</td></tr>";
  }

  function renderShowtimes(){
    var dateFilter = document.getElementById("showtimeDate").value;
    var locationFilter = document.getElementById("showtimeLocationFilter").value;
    var filtered = state.showtimes.filter(function(show){ return (!dateFilter || show.date === dateFilter) && (locationFilter === "all" || show.location_id === locationFilter); });
    filtered.sort(function(a,b){ return (a.date+a.start_time).localeCompare(b.date+b.start_time); });
    document.getElementById("showtimesBody").innerHTML = filtered.length ? filtered.map(function(show){
      return "<tr><td><strong>"+escapeHtml(show.movie_title)+"</strong></td><td>"+escapeHtml(show.location_name)+"</td><td>"+dateLabel(show.date)+"</td><td><span class=\"booking-code\">"+escapeHtml(show.start_time)+"</span></td><td>"+money(show.price_kes)+"</td><td><button class=\"table-action remove\" data-showtime-action=\"remove\" data-id=\""+escapeHtml(show.id)+"\">Remove</button></td></tr>";
    }).join("") : "<tr><td colspan=\"6\" class=\"empty-row\">No showtimes match this filter.</td></tr>";
    var locationSelect = document.getElementById("showtimeLocationFilter");
    locationSelect.innerHTML = "<option value=\"all\">All screens</option>" + state.locations.map(function(location){ return "<option value=\""+escapeHtml(location.id)+"\">"+escapeHtml(location.name)+"</option>"; }).join("");
    locationSelect.value = state.locations.some(function(location){ return location.id === locationFilter; }) ? locationFilter : "all";
  }

  function renderSeats(){
    document.getElementById("seatCards").innerHTML = state.locations.map(function(location){
      var load = Number(location.load_percent || 0);
      var tone = load > 85 ? "critical" : load > 65 ? "warn" : "";
      return "<article class=\"seat-card "+tone+"\"><h3>"+escapeHtml(location.name)+"</h3><p>"+escapeHtml(location.type)+" screen</p><div class=\"seat-number-row\"><strong>"+Number(location.available || 0)+"</strong><span>available</span></div><div class=\"seat-bar\"><span style=\"width:"+Math.min(100,load)+"%\"></span></div><div class=\"seat-foot\"><span>"+load+"% reserved</span><strong>"+Number(location.reserved || 0)+" / "+Number(location.capacity || 0)+"</strong></div></article>";
    }).join("");
    document.getElementById("seatsBody").innerHTML = state.locations.map(function(location){
      return "<tr><td><strong>"+escapeHtml(location.name)+"</strong></td><td>"+escapeHtml(location.type)+"</td><td>"+location.capacity+"</td><td>"+location.reserved+"</td><td><strong>"+location.available+"</strong></td><td><span class=\"status-badge "+(location.load_percent > 85 ? "cancelled" : location.load_percent > 65 ? "pending":"confirmed")+"\">"+location.load_percent+"% full</span></td></tr>";
    }).join("");
  }

  function renderAll(){ renderStats(); renderOverview(); renderMovies(); renderBookings(); renderShowtimes(); renderSeats(); }

  function loadData(){
    return Promise.all([request("/catalog"), request("/bookings"), request("/locations"), request("/showtimes")]).then(function(results){
      state.movies = results[0].movies || [];
      state.locations = results[2].locations || [];
      state.bookings = results[1].bookings || [];
      state.showtimes = results[3].showtimes || [];
      if(!document.getElementById("showtimeDate").value){ document.getElementById("showtimeDate").value = new Date().toISOString().slice(0,10); }
      renderAll();
    }).catch(function(error){ showToast(error.message + ". Start the site with `npm start`.", true); });
  }

  function openMovieModal(movie){
    var modal = document.getElementById("movieModal");
    document.getElementById("movieModalTitle").textContent = movie ? "Edit movie" : "Add movie";
    document.getElementById("movieId").value = movie ? movie.id : "";
    document.getElementById("movieTitle").value = movie ? movie.title : "";
    document.getElementById("movieGenre").value = movie ? movie.genre : "";
    document.getElementById("movieRating").value = movie ? movie.age_rating : "PG";
    document.getElementById("movieRuntime").value = movie ? formatRuntime(movie.duration_minutes) : "1h 45m";
    document.getElementById("moviePoster").value = movie ? (movie.poster_url || "") : "";
    document.getElementById("movieRelease").value = movie ? (movie.release_label || "") : "";
    document.getElementById("movieStatus").value = movie && movie.is_coming_soon ? "soon" : "showing";
    document.getElementById("movieImax").checked = Boolean(movie && movie.is_imax);
    modal.hidden = false;
    document.getElementById("movieTitle").focus();
  }

  function closeMovieModal(){ document.getElementById("movieModal").hidden = true; }

  function saveMovie(event){
    event.preventDefault();
    var form = new FormData(event.target);
    var body = {title:form.get("title"), genre:form.get("genre"), rating:form.get("rating"), runtime:form.get("runtime"), poster:form.get("poster"), releaseLabel:form.get("releaseLabel"), status:form.get("status"), imax:form.get("imax") === "on"};
    var movieId = form.get("movieId");
    request(movieId ? "/movies/" + encodeURIComponent(movieId) : "/movies", {method:movieId ? "PATCH":"POST", body:JSON.stringify(body)}).then(function(){ closeMovieModal(); showToast(movieId ? "Movie updated":"Movie added"); return loadData(); }).catch(function(error){ showToast(error.message, true); });
  }

  function removeMovie(movieId){
    var movie = state.movies.find(function(item){ return item.id === movieId; });
    if(!movie || !window.confirm("Remove " + movie.title + " from the catalogue?")){ return; }
    request("/movies/" + encodeURIComponent(movieId), {method:"DELETE"}).then(function(){ showToast("Movie removed"); return loadData(); }).catch(function(error){ showToast(error.message, true); });
  }

  function openShowtimeModal(){
    var movieSelect = document.getElementById("showtimeMovie");
    var locationSelect = document.getElementById("showtimeLocation");
    movieSelect.innerHTML = state.movies.filter(function(movie){ return movie.is_now_showing; }).map(function(movie){ return "<option value=\""+escapeHtml(movie.id)+"\">"+escapeHtml(movie.title)+"</option>"; }).join("");
    locationSelect.innerHTML = state.locations.map(function(location){ return "<option value=\""+escapeHtml(location.id)+"\">"+escapeHtml(location.name)+"</option>"; }).join("");
    document.getElementById("showtimeDateForm").value = document.getElementById("showtimeDate").value || new Date().toISOString().slice(0,10);
    document.getElementById("showtimeStart").value = "19:30";
    document.getElementById("showtimePrice").value = "650";
    document.getElementById("showtimeModal").hidden = false;
  }

  function closeShowtimeModal(){ document.getElementById("showtimeModal").hidden = true; }

  function saveShowtime(event){
    event.preventDefault();
    var form = new FormData(event.target);
    request("/showtimes", {method:"POST", body:JSON.stringify({movie_id:form.get("movie_id"),location_id:form.get("location_id"),date:form.get("date"),start_time:form.get("start_time"),price_kes:Number(form.get("price_kes"))})}).then(function(){ closeShowtimeModal(); showToast("Showtime published"); return loadData(); }).catch(function(error){ showToast(error.message, true); });
  }

  function removeShowtime(showtimeId){
    if(!window.confirm("Remove this showtime? Existing bookings will remain in the booking desk.")){ return; }
    request("/showtimes/" + encodeURIComponent(showtimeId), {method:"DELETE"}).then(function(){ showToast("Showtime removed"); return loadData(); }).catch(function(error){ showToast(error.message, true); });
  }

  document.querySelectorAll(".nav-item").forEach(function(item){ item.addEventListener("click", function(){ setSection(item.getAttribute("data-section")); }); });
  document.querySelectorAll("[data-section-link]").forEach(function(item){ item.addEventListener("click", function(){ setSection(item.getAttribute("data-section-link")); }); });
  document.getElementById("mobileMenu").addEventListener("click", function(){ document.getElementById("sidebar").classList.toggle("open"); });
  document.getElementById("addMovieButton").addEventListener("click", function(){ openMovieModal(); });
  document.getElementById("addMovieButtonMovies").addEventListener("click", function(){ openMovieModal(); });
  document.getElementById("closeMovieModal").addEventListener("click", closeMovieModal);
  document.getElementById("cancelMovie").addEventListener("click", closeMovieModal);
  document.getElementById("movieForm").addEventListener("submit", saveMovie);
  document.getElementById("movieModal").addEventListener("click", function(event){ if(event.target.id === "movieModal") closeMovieModal(); });
  document.getElementById("moviesBody").addEventListener("click", function(event){
    var button = event.target.closest("[data-movie-action]"); if(!button) return;
    var movie = state.movies.find(function(item){ return item.id === button.getAttribute("data-id"); });
    if(button.getAttribute("data-movie-action") === "edit") openMovieModal(movie); else removeMovie(button.getAttribute("data-id"));
  });
  document.getElementById("movieSearch").addEventListener("input", renderMovies);
  document.getElementById("movieFilter").addEventListener("change", renderMovies);
  document.getElementById("bookingSearch").addEventListener("input", renderBookings);
  document.getElementById("bookingFilter").addEventListener("change", renderBookings);
  document.getElementById("logoutAdmin").addEventListener("click", function(){
    request("/admin/logout", {method:"POST"}).finally(function(){ window.location.href = "/admin-login.html"; });
  });
  document.getElementById("addShowtimeButton").addEventListener("click", openShowtimeModal);
  document.getElementById("closeShowtimeModal").addEventListener("click", closeShowtimeModal);
  document.getElementById("cancelShowtime").addEventListener("click", closeShowtimeModal);
  document.getElementById("showtimeForm").addEventListener("submit", saveShowtime);
  document.getElementById("showtimeModal").addEventListener("click", function(event){ if(event.target.id === "showtimeModal") closeShowtimeModal(); });
  document.getElementById("showtimeDate").addEventListener("change", renderShowtimes);
  document.getElementById("showtimeLocationFilter").addEventListener("change", renderShowtimes);
  document.getElementById("showtimesBody").addEventListener("click", function(event){ var button = event.target.closest("[data-showtime-action]"); if(button) removeShowtime(button.getAttribute("data-id")); });
  document.getElementById("resetDemo").addEventListener("click", function(){ showToast("Reset requires removing data/db.json and restarting the server", true); });

  var requestedSection = window.location.hash.replace("#","");
  if(["overview","movies","showtimes","bookings","seats"].indexOf(requestedSection) !== -1) setSection(requestedSection);
  document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("en-GB", {weekday:"long", day:"2-digit", month:"long", year:"numeric"}).toUpperCase();
  request("/admin/session").then(function(){ return loadData(); }).catch(function(){ window.location.href = "/admin-login.html"; });
})();
