(function(){
  "use strict";

  const API_BASE = window.location.protocol === "file:" ? "http://localhost:3000/api" : "/api";

  /* ---------------- Photo helpers ---------------- */

  function hasPhoto(src){
    return !!src && src.indexOf("*") === -1;
  }

  var IMG_STYLE = 'width:100%;height:100%;object-fit:cover;display:block;';


  /* ---------------- Data ---------------- */

  var palettes = [
    ["#3d1f22","#1a0f12"],
    ["#1f2e3d","#0f151f"],
    ["#2e2013","#150f0a"],
    ["#1c2d24","#0d1611"],
    ["#331f3d","#160c1a"],
    ["#3d2f14","#171207"],
    ["#182233","#0a0e17"],
    ["#3d1a1a","#180a0a"]
  ];

  function posterSvg(i, title){
    var p = palettes[i % palettes.length];

    return '<svg viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="g'+i+'" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="'+p[0]+'"/>' +
      '<stop offset="100%" stop-color="'+p[1]+'"/>' +
      '</linearGradient></defs>' +
      '<rect width="300" height="450" fill="url(#g'+i+')"/>' +
      '<circle cx="'+(60+(i*37)%180)+'" cy="'+(90+(i*53)%160)+'" r="'+(70+(i*17)%60)+'" fill="rgba(231,172,63,0.10)"/>' +
      '<rect x="0" y="330" width="300" height="120" fill="rgba(0,0,0,0.25)"/>' +
      '</svg>';
  }

  function posterMedia(item, i){
    if(hasPhoto(item.poster)){
      return '<img src="'+item.poster+'" alt="'+item.title+' poster" loading="lazy" style="'+IMG_STYLE+'">';
    }

    return posterSvg(i, item.title) +
      '<div class="poster-tag">'+item.title+'</div>';
  }


  /* ---------------- Initial poster data ---------------- */

  var nowShowing = [
    {
      title:"By Any Means",
      genre:"Action",
      rating:"16+",
      runtime:"1h 40m",
      imax:false,
      poster:"images/d785c5f092d9dc495c24e924dd1ad45f.jpg"
    },
    {
      title:"Spider-Man: Brand New Day",
      genre:"Superhero",
      rating:"PG",
      runtime:"2h 24m",
      imax:false,
      poster:"images/cc70e1c36c6f8d8c278b5aee1f2c0ff5.jpg"
    },
    {
      title:"Coyote vs Acme",
      genre:"Family / Comedy",
      rating:"PG",
      runtime:"1h 43m",
      imax:false,
      poster:"images/5ae8ccc7b81b3d78bdf1ef7edd196605.jpg"
    },
    {
      title:"Moana (Live Action)",
      genre:"Adventure",
      rating:"PG",
      runtime:"2h 00m",
      imax:false,
      poster:"images/834ff4d6e1030234fc64dd5cfb2adc8c.jpg"
    },
    {
      title:"Practical Magic 2",
      genre:"Comedy",
      rating:"PG",
      runtime:"2h 10m",
      imax:false,
      poster:"images/d6a508cecb405d4ec56ab83db99a9ce4.jpg"
    },
    {
      title:"Runner",
      genre:"Thriller",
      rating:"16+",
      runtime:"1h 50m",
      imax:false,
      poster:"images/a552d826a5629d7d6f89dabfdd5212df.jpg"
    },
    {
      title:"Dune: Part Three",
      genre:"Sci-Fi",
      rating:"16+",
      runtime:"1h 40m",
      imax:true,
      poster:"images/5b80db5c8c88af96c6c8f3d381923b7b.jpg"
    },
    {
      title:"East West Love",
      genre:"Romance",
      rating:"TBC",
      runtime:"1h 40m",
      imax:false,
      poster:"images/ad25b629fa6715d007e49b533b3b5b59.jpg"
    },
    {
      title:"The Odyssey",
      genre:"Epic / Adventure",
      rating:"16+",
      runtime:"3h 05m",
      imax:false,
      poster:"images/032322a6e329894c39e3e7224bc78aa0.jpg"
    },
    {
      title:"Resident Evil",
      genre:"Horror",
      rating:"18+",
      runtime:"1h 30m",
      imax:true,
      poster:"images/226354a6a329f872ab001d795672e2bc.jpg"
    },
    {
      title:"Avengers: Endgame Encore",
      genre:"Superhero",
      rating:"PG",
      runtime:"3h 05m",
      imax:true,
      poster:"images/90c16dc0118c71cc2b33bc479f911d2b.jpg"
    }
  ];

  var comingSoon = [
    {
      title:"Digger",
      date:"2 Oct",
      poster:"images/e09021748dcfe2108176ef93d9a85006.jpg"
    },
    {
      title:"Street Fighter",
      date:"16 Oct",
      poster:"images/26f45b32202ad32cdd6c4a658429f3bd.jpg"
    },
    {
      title:"Clayface",
      date:"23 Oct",
      poster:"images/474327bb8b2d2d417e9d5c395c9d6dd5.jpg"
    },
    {
      title:"The Cat in the Hat",
      date:"6 Nov",
      poster:"images/0f5713d9a22659f4ae5a3094af215bb2.jpg"
    },
    {
      title:"The Hunger Games: Sunrise on the Reaping",
      date:"20 Nov",
      poster:"images/f6c634a2ac5d5a82669c1ed5f426dc6c.jpg"
    },
    {
      title:"Violent Night 2",
      date:"4 Dec",
      poster:"images/43335c452d51ca98ab43f276a454c44c.jpg"
    },
    {
      title:"Zero A.D.",
      date:"11 Dec",
      poster:"images/d585e62bc45d860070a3583a565c1bff.jpg"
    },
    {
      title:"Avengers: Doomsday",
      date:"19 Dec",
      poster:"images/91f168d29854d15717761c64bf4b206a.jpg"
    }
  ];


var locations = [
    {id:"loc_grand", name:"The Grand", sub:"Standard · 220 seats"},
    {id:"loc_reel", name:"The Reel", sub:"Standard · 180 seats"},
    {id:"loc_vault", name:"The Vault", sub:"Standard · 140 seats"},
    {id:"loc_imax", name:"IMAX", sub:"IMAX · 286 seats"}
];
var selectedLocationId = locations[0].id;


  /* ---------------- Hero ---------------- */

  var heroSlides = [
    {
      tag:"Now Showing · IMAX",
      title:"Dune: Part Three",
      meta:["Sci-Fi","1h 40m","16+"],
      imax:true,
      i:8,
      video:"videos/60e9f97effbb8cc6d21bf193b56254d2_720w.mp4"
    },
    {
      tag:"Now Showing · IMAX",
      title:"Resident Evil",
      meta:["Horror","1h 30m","18+"],
      imax:true,
      i:0,
      video:"videos/2996e6a449a930fe7e5545351d982425.mp4"
    },
    {
      tag:"Now Showing",
      title:"The Odyssey",
      meta:["Adventure","3h 05m","16+"],
      imax:true,
      i:2,
      video:"videos/d0bba3fe9b7946aa8fe86750cb8b7b1b_720w.mp4"
    },
    {
      tag:"Now Showing · IMAX",
      title:"Avengers: Endgame Encore",
      meta:["Superhero","3h 05m","PG"],
      imax:true,
      i:8,
      video:"videos/b0a72fe42a19faa4aa4eb110c2def7b7.mp4"
    }
  ];


  /* ---------------- Header shrink on scroll ---------------- */

  var header = document.getElementById("siteHeader");

  window.addEventListener("scroll", function(){
    header.classList.toggle("scrolled", window.scrollY > 40);
  }, {passive:true});


  /* ---------------- Hero build ---------------- */

  var hero = document.querySelector(".hero");
  var dotsWrap = document.getElementById("heroDots");

  function posterSvgFull(i){
    var p = palettes[i % palettes.length];

    return '<defs><radialGradient id="hg'+i+'" cx="30%" cy="30%" r="80%">'+
      '<stop offset="0%" stop-color="'+p[0]+'"/>'+
      '<stop offset="100%" stop-color="'+p[1]+'"/>'+
      '</radialGradient></defs>'+
      '<rect width="1600" height="900" fill="url(#hg'+i+')"/>';
  }

  heroSlides.forEach(function(s, idx){

    var el = document.createElement("div");

    el.className = "slide" + (idx===0 ? " active":"");

    var chips = s.meta.map(function(m,mi){
      return '<span class="chip'+
        (s.imax&&mi===0?' imax':'')+
        '">'+m+'</span>';
    }).join("");

    var bgHtml;

    if(hasPhoto(s.video)){

      bgHtml =
        '<video autoplay muted loop playsinline preload="auto" style="'+IMG_STYLE+'"' +
        (hasPhoto(s.bg) ? ' poster="'+s.bg+'"' : '') +
        '>' +
        '<source src="'+s.video+'" type="video/mp4">' +
        '</video>';

    } else if(hasPhoto(s.bg)){

      bgHtml =
        '<img src="'+s.bg+'" alt="" style="'+IMG_STYLE+'">';

    } else {

      bgHtml =
        '<svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">'+
        posterSvgFull(s.i)+
        '</svg>';
    }

    el.innerHTML =
      '<div class="slide-bg">'+bgHtml+'</div>'+
      '<div class="hero-inner wrap">'+
        '<div class="hero-tag">'+s.tag+'</div>'+
        '<h1 class="hero-title">'+s.title+'</h1>'+
        '<div class="hero-meta">'+chips+'</div>'+
        '<div class="hero-actions">'+
          '<a href="#showing" class="btn btn-gold">Book tickets</a>'+
          '<a href="#showing" class="btn btn-line">View trailer</a>'+
        '</div>'+
      '</div>';

    hero.insertBefore(el, document.getElementById("heroDots"));

    var dot = document.createElement("button");

    if(idx===0){
      dot.className = "active";
    }

    dot.addEventListener("click", function(){
      goTo(idx);
    });

    dotsWrap.appendChild(dot);
  });


  var slides = document.querySelectorAll(".slide");
  var dots = document.querySelectorAll(".hero-dots button");
  var current = 0;
  var timer;

  function goTo(idx){

    slides[current].classList.remove("active");
    dots[current].classList.remove("active");

    current = (idx + slides.length) % slides.length;

    slides[current].classList.add("active");
    dots[current].classList.add("active");

    resetTimer();
  }

  function resetTimer(){

    clearInterval(timer);

    timer = setInterval(function(){
      goTo(current+1);
    }, 20000);
  }

  resetTimer();


  /* ---------------- Filmstrip reel dots ---------------- */

  var reel = document.getElementById("reel");
  var reelCount = Math.ceil(window.innerWidth / 18) + 2;

  for(var r=0;r<reelCount;r++){
    var sp=document.createElement("span");
    reel.appendChild(sp);
  }


  /* ---------------- Locations ---------------- */

  var locRow = document.getElementById("locRow");

  function renderLocationTabs(){

    locRow.innerHTML = "";

    locations.forEach(function(loc, i){

    var b = document.createElement("button");

    b.className = "loc-tab" + (loc.id === selectedLocationId ? " active":"");

    b.innerHTML =
      "<span>"+loc.name+"</span>"+
      "<small>"+loc.sub+"</small>";

    b.addEventListener("click", function(){

      document.querySelectorAll(".loc-tab").forEach(function(t){
        t.classList.remove("active");
      });

      b.classList.add("active");
      selectedLocationId = loc.id;

      renderGrid();
    });

    locRow.appendChild(b);
    });
  }

  renderLocationTabs();


  /* ---------------- Filter + grid ---------------- */

  var grid = document.getElementById("movieGrid");
  var activeFilter = "showing";

  document.getElementById("filterShowing").addEventListener("click", function(){
    setFilter("showing");
  });

  document.getElementById("filterSoon").addEventListener("click", function(){
    setFilter("soon");
  });


  function setFilter(f){

    activeFilter = f;

    document.getElementById("filterShowing")
      .classList.toggle("active", f==="showing");

    document.getElementById("filterSoon")
      .classList.toggle("active", f==="soon");

    renderGrid();
  }


  /* ---------------- Render movie grid ---------------- */

  function renderGrid(){

    grid.style.opacity = "0";

    setTimeout(function(){

      grid.innerHTML = "";

      var list =
        activeFilter === "showing"
          ? nowShowing
          : comingSoon.map(function(c,ci){

              return {
                title:c.title,
                genre:"Coming " + c.date,
                rating:"TBC",
                runtime:"",
                imax:c.imax || false,
                poster:c.poster
              };

            });


      list.forEach(function(m, i){

        var card = document.createElement("div");

        card.className = "movie-card";

        card.innerHTML =
          '<div class="poster">'+
            '<div class="badge-row">'+
              '<span class="badge rated">'+m.rating+'</span>'+
              (m.imax
                ? '<span class="badge imax-badge">IMAX</span>'
                : '')+
            '</div>'+

            posterMedia(m, i)+

            '<div class="book-overlay" aria-hidden="true">'+
              '<span class="book-pill">'+
                (activeFilter==="showing"
                  ? "Book now"
                  : "Notify me")+
              '</span>'+
            '</div>'+

          '</div>'+

          '<div class="card-body">'+
            '<h3>'+m.title+'</h3>'+
            '<div class="runtime">'+
              m.genre+
              (m.runtime ? " · "+m.runtime : "")+
            '</div>'+
          '</div>';

        grid.appendChild(card);

        card.querySelector(".book-overlay").addEventListener("click", function(event){
          event.stopPropagation();
          if(activeFilter === "showing"){
            openBookingModal(m);
          }
        });

        card.addEventListener("click", function(){
  openBookingModal(m);
});

      });


      grid.style.transition = "opacity .35s ease";
      grid.style.opacity = "1";

    }, 180);
  }

var bookingFlow = {
  movie:null,
  showtimes:[],
  showtime:null,
  seats:[],
  selectedSeats:[]
};

function escapeBookingText(value){
  return String(value == null ? "" : value)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/\"/g,"&quot;").replace(/'/g,"&#039;");
}

function todayISO(){
  var now = new Date();
  var month = String(now.getMonth()+1).padStart(2,"0");
  var day = String(now.getDate()).padStart(2,"0");
  return now.getFullYear()+"-"+month+"-"+day;
}

function bookingRequest(path, options){
  return fetch(API_BASE + path, Object.assign({headers:{"Content-Type":"application/json"}}, options || {}))
    .then(function(response){
      return response.json().catch(function(){ return {}; }).then(function(body){
        if(!response.ok){ throw new Error(body.error || "The booking request could not be completed"); }
        return body;
      });
    });
}

function openBookingModal(movie){
  var modal = document.getElementById("bookingModal");
  var content = document.getElementById("modalContent");

  if(!movie.id){
    content.innerHTML = '<div class="booking-loading">Loading live showtimes…</div>';
    modal.classList.add("open");
    bookingRequest("/catalog")
      .then(function(data){
        var liveMovie = (data.movies || []).find(function(item){ return item.title === movie.title; });
        if(!liveMovie){ throw new Error("This movie is not available for booking yet."); }
        var hours = Math.floor(Number(liveMovie.duration_minutes || 0) / 60);
        var minutes = Number(liveMovie.duration_minutes || 0) % 60;
        openBookingModal({
          id:liveMovie.id,
          title:liveMovie.title,
          genre:liveMovie.genre,
          rating:liveMovie.age_rating || "TBC",
          runtime:hours + "h" + (minutes ? " " + String(minutes).padStart(2,"0") + "m" : ""),
          imax:Boolean(liveMovie.is_imax),
          poster:liveMovie.poster_url || ""
        });
      })
      .catch(function(error){ content.innerHTML = '<div class="booking-empty">'+escapeBookingText(error.message)+'. Make sure the cinema server is running with <code>npm start</code>.</div>'; });
    return;
  }

  bookingFlow = {movie:movie, showtimes:[], showtime:null, seats:[], selectedSeats:[]};
  content.innerHTML =
    '<div class="booking-flow">'+
      '<p class="eyebrow">RESERVE YOUR SEATS</p>'+
      '<h3>'+escapeBookingText(movie.title)+'</h3>'+
      '<div class="runtime">'+escapeBookingText(movie.genre)+(movie.runtime?' · '+escapeBookingText(movie.runtime):'')+'</div>'+
      '<div class="booking-controls">'+
        '<label>Screen<select id="bookingLocation">'+locations.map(function(loc){ return '<option value="'+escapeBookingText(loc.id)+'"'+(loc.id===selectedLocationId?' selected':'')+'>'+escapeBookingText(loc.name)+'</option>'; }).join('')+'</select></label>'+
        '<label>Date<input type="date" id="bookingDate" value="'+todayISO()+'"></label>'+
      '</div>'+
      '<div id="bookingStage" class="booking-stage"><div class="booking-loading">Loading showtimes…</div></div>'+
    '</div>';

  modal.classList.add("open");
  document.getElementById("bookingLocation").addEventListener("change", function(){ selectedLocationId = this.value; loadBookingShowtimes(); });
  document.getElementById("bookingDate").addEventListener("change", loadBookingShowtimes);
  loadBookingShowtimes();
}

function loadBookingShowtimes(){
  var stage = document.getElementById("bookingStage");
  if(!stage || !bookingFlow.movie || !bookingFlow.movie.id){
    if(stage){ stage.innerHTML = '<div class="booking-empty">Start the cinema server to load live showtimes.</div>'; }
    return;
  }

  stage.innerHTML = '<div class="booking-loading">Loading showtimes…</div>';
  var date = document.getElementById("bookingDate").value;
  var locationId = document.getElementById("bookingLocation").value;
  bookingRequest('/showtimes?movie_id='+encodeURIComponent(bookingFlow.movie.id)+'&location_id='+encodeURIComponent(locationId)+'&date='+encodeURIComponent(date))
    .then(function(data){
      bookingFlow.showtimes = data.showtimes || [];
      if(!bookingFlow.showtimes.length){
        stage.innerHTML = '<div class="booking-empty">No showtimes are scheduled for this screen and date.</div>';
        return;
      }
      stage.innerHTML =
        '<div class="booking-step-label">1 · Choose a showtime</div>'+
        '<div class="show-times">'+bookingFlow.showtimes.map(function(show){ return '<button type="button" data-showtime="'+escapeBookingText(show.id)+'"><strong>'+escapeBookingText(show.start_time)+'</strong><small>KES '+Number(show.price_kes).toLocaleString('en-KE')+'</small></button>'; }).join('')+'</div>';
      stage.querySelectorAll('[data-showtime]').forEach(function(button){
        button.addEventListener('click', function(){
          bookingFlow.showtime = bookingFlow.showtimes.find(function(show){ return show.id === button.getAttribute('data-showtime'); });
          loadBookingSeats();
        });
      });
    })
    .catch(function(error){ stage.innerHTML = '<div class="booking-empty">'+escapeBookingText(error.message)+'</div>'; });
}

function loadBookingSeats(){
  var stage = document.getElementById("bookingStage");
  stage.innerHTML = '<div class="booking-loading">Checking seat availability…</div>';
  bookingRequest('/showtimes/'+encodeURIComponent(bookingFlow.showtime.id)+'/seats')
    .then(function(data){ bookingFlow.seats = data.seats || []; bookingFlow.selectedSeats = []; renderSeatPicker(); })
    .catch(function(error){ stage.innerHTML = '<div class="booking-empty">'+escapeBookingText(error.message)+'</div>'; });
}

function renderSeatPicker(){
  var stage = document.getElementById("bookingStage");
  var selectedCount = bookingFlow.selectedSeats.length;
  var total = selectedCount * Number(bookingFlow.showtime.price_kes || 0);
  stage.innerHTML =
    '<div class="booking-step-label">2 · Choose your seats <small>Up to 8 seats</small></div>'+
    '<div class="seat-legend"><span><i class="available"></i> Available</span><span><i class="selected"></i> Selected</span><span><i class="taken"></i> Taken</span></div>'+
    '<div class="cinema-screen-label">SCREEN</div>'+
    '<div class="booking-seats" id="bookingSeats">'+bookingFlow.seats.map(function(seat){ return '<button type="button" class="seat '+seat.status+'" data-seat="'+escapeBookingText(seat.id)+'" '+(seat.status === 'booked' ? 'disabled':'')+'>'+escapeBookingText(seat.id)+'</button>'; }).join('')+'</div>'+
    '<div class="booking-summary"><span><strong id="selectedSeatCount">'+selectedCount+'</strong> seat'+(selectedCount === 1 ? '':'s')+' selected</span><strong id="selectedSeatTotal">KES '+total.toLocaleString('en-KE')+'</strong></div>'+
    '<form id="checkoutForm" class="checkout-form">'+
      '<div class="booking-step-label">3 · Your details</div>'+
      '<div class="checkout-grid"><label>Full name<input required name="name" placeholder="Your name"></label><label>Email<input required type="email" name="email" placeholder="you@example.com"></label><label>Phone<input name="phone" placeholder="+254 7…"></label><label>Payment method<select name="payment_method"><option value="Demo M-Pesa">M-Pesa (demo checkout)</option><option value="Demo Card">Card (demo checkout)</option></select></label></div>'+
      '<button class="btn btn-gold checkout-button" type="submit">Continue to payment · KES '+total.toLocaleString('en-KE')+'</button>'+ 
    '</form>';

  document.querySelectorAll("#bookingSeats .seat.available").forEach(function(button){
    button.addEventListener("click", function(){
      var seatId = button.getAttribute("data-seat");
      var index = bookingFlow.selectedSeats.indexOf(seatId);
      if(index >= 0){ bookingFlow.selectedSeats.splice(index,1); button.classList.remove("selected"); }
      else if(bookingFlow.selectedSeats.length < 8){ bookingFlow.selectedSeats.push(seatId); button.classList.add("selected"); }
      var count = bookingFlow.selectedSeats.length;
      var amount = count * Number(bookingFlow.showtime.price_kes || 0);
      document.getElementById("selectedSeatCount").textContent = count;
      document.getElementById("selectedSeatTotal").textContent = "KES "+amount.toLocaleString('en-KE');
      document.querySelector(".checkout-button").textContent = "Continue to payment · KES "+amount.toLocaleString('en-KE');
    });
  });
  document.getElementById("checkoutForm").addEventListener("submit", submitBooking);
}

function submitBooking(event){
  event.preventDefault();
  var stage = document.getElementById("bookingStage");
  if(!bookingFlow.selectedSeats.length){ stage.insertAdjacentHTML("afterbegin", '<div class="booking-error">Select at least one seat to continue.</div>'); return; }
  var form = new FormData(event.target);
  var paymentMethod = form.get("payment_method");
  var button = event.target.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Holding seats…";
  bookingRequest("/bookings", {method:"POST", body:JSON.stringify({showtime_id:bookingFlow.showtime.id, seat_ids:bookingFlow.selectedSeats, payment_method:paymentMethod, customer:{name:form.get("name"),email:form.get("email"),phone:form.get("phone")}})})
    .then(function(result){ button.textContent = "Processing payment…"; return bookingRequest("/payments/checkout", {method:"POST", body:JSON.stringify({booking_id:result.booking.id, payment_method:paymentMethod})}); })
    .then(function(result){
      var booking = result.booking;
      stage.innerHTML = '<div class="booking-confirmation"><div class="confirmation-mark">✓</div><p class="eyebrow">BOOKING CONFIRMED</p><h4>Enjoy the show.</h4><p>Your seats for <strong>'+escapeBookingText(booking.movie_title)+'</strong> are reserved.</p><div class="confirmation-card"><span>Booking reference</span><strong>'+escapeBookingText(booking.reference)+'</strong><small>'+escapeBookingText(booking.location_name)+' · '+escapeBookingText(booking.start_time)+' · '+escapeBookingText(booking.seat_ids.join(', '))+'</small></div><button type="button" class="btn btn-line" id="confirmationClose">Done</button></div>';
      document.getElementById("confirmationClose").addEventListener("click", function(){ document.getElementById("bookingModal").classList.remove("open"); });
    })
    .catch(function(error){ button.disabled = false; button.textContent = "Try payment again"; stage.insertAdjacentHTML("afterbegin", '<div class="booking-error">'+escapeBookingText(error.message)+'</div>'); });
}

document.getElementById("modalClose").addEventListener("click", function(){
  document.getElementById("bookingModal").classList.remove("open");
});
  /* =========================================================
     BACKEND MOVIE CONNECTION
     ========================================================= */

  async function legacyLoadMoviesFromAPI(){

    try{

      console.log("Loading movies from:", API_BASE + "/movies");

      var response = await fetch(API_BASE + "/movies");

      if(!response.ok){
        throw new Error("Backend returned HTTP " + response.status);
      }

      var data = await response.json();

      if(!data.movies || !Array.isArray(data.movies)){
        throw new Error("Invalid movies response from backend");
      }


      /*
       * Save the old poster images before replacing the
       * frontend movie data with the backend data.
       */
      var posterMap = {};

      nowShowing.forEach(function(movie){
        if(movie.title && movie.poster){
          posterMap[movie.title.toLowerCase()] = movie.poster;
        }
      });

      comingSoon.forEach(function(movie){
        if(movie.title && movie.poster){
          posterMap[movie.title.toLowerCase()] = movie.poster;
        }
      });


      function findOldPoster(title){

        var key = title.toLowerCase();

        if(posterMap[key]){
          return posterMap[key];
        }

        /*
         * Handle titles that were slightly different
         * between your old frontend and backend.
         */
        var aliases = {
          "practical magic":
            "practical magic 2"
        };

        if(aliases[key] && posterMap[aliases[key]]){
          return posterMap[aliases[key]];
        }

        return "";
      }


      /* ---------------- Now Showing from backend ---------------- */

      nowShowing = data.movies
        .filter(function(movie){
          return Number(movie.is_now_showing) === 1 ||
                 movie.isNowShowing === true;
        })
        .map(function(movie){

          var hours = Math.floor(movie.duration_minutes / 60);

          var minutes = movie.duration_minutes % 60;

          var runtime = hours + "h";

          if(minutes > 0){
            runtime += " " + String(minutes).padStart(2,"0") + "m";
          }

          return {
            id: movie.id,
            title: movie.title,
            genre: movie.genre,
            rating: movie.age_rating || "TBC",
            runtime: runtime,
            imax:
              Number(movie.is_imax) === 1 ||
              movie.isImax === true,
            poster:
              movie.poster_url ||
              findOldPoster(movie.title)
          };

        });
        


      /* ---------------- Coming Soon from backend ---------------- */

      comingSoon = data.movies
        .filter(function(movie){
          return Number(movie.is_coming_soon) === 1 ||
                 movie.isComingSoon === true;
        })
        .map(function(movie){

          var releaseDate = new Date(
            movie.release_date + "T00:00:00"
          );

          var date = releaseDate.toLocaleDateString("en-GB", {
            day:"numeric",
            month:"short"
          });

          return {
            id: movie.id,
            title: movie.title,
            date: date,
            poster:
              movie.poster_url ||
              findOldPoster(movie.title),
            imax:
              Number(movie.is_imax) === 1 ||
              movie.isImax === true
          };

        });


      /* Update movie cards */

      renderGrid();


      /* Update Coming Soon strip */

      renderComingSoonStrip();


      console.log(
        "Movies loaded successfully:",
        data.movies.length
      );

    }catch(error){

      console.error(
        "Could not load movies from backend:",
        error
      );

      /*
       * If the backend is temporarily unavailable,
       * your original frontend data still works.
       */
      renderGrid();

      renderComingSoonStrip();

    }

  }


  async function loadMoviesFromAPI(){
    try{
      var response = await fetch(API_BASE + "/catalog");
      if(!response.ok){ throw new Error("Backend returned HTTP " + response.status); }
      var data = await response.json();
      if(!Array.isArray(data.movies)){ throw new Error("Invalid catalogue response"); }

      locations = (data.locations || []).map(function(location){
        return {id:location.id,name:location.name,sub:location.type + " · " + location.capacity + " seats"};
      });
      if(!locations.length){ locations = [{id:"loc_grand",name:"The Grand",sub:"Standard · 220 seats"}]; }
      if(!locations.some(function(location){ return location.id === selectedLocationId; })){ selectedLocationId = locations[0].id; }
      renderLocationTabs();

      function isTrue(value){ return Number(value) === 1 || value === true; }
      function runtime(minutes){
        var hours = Math.floor(Number(minutes || 0) / 60);
        var mins = Number(minutes || 0) % 60;
        return hours + "h" + (mins ? " " + String(mins).padStart(2,"0") + "m" : "");
      }

      nowShowing = data.movies.filter(function(movie){ return isTrue(movie.is_now_showing); }).map(function(movie){
        return {id:movie.id,title:movie.title,genre:movie.genre,rating:movie.age_rating || "TBC",runtime:runtime(movie.duration_minutes),imax:isTrue(movie.is_imax),poster:movie.poster_url || ""};
      });
      comingSoon = data.movies.filter(function(movie){ return isTrue(movie.is_coming_soon); }).map(function(movie){
        return {id:movie.id,title:movie.title,date:movie.release_label || "Coming soon",poster:movie.poster_url || "",imax:isTrue(movie.is_imax)};
      });
      renderGrid();
      renderComingSoonStrip();
    }catch(error){
      console.warn("Could not load the local cinema API:", error.message);
      renderGrid();
      renderComingSoonStrip();
    }
  }


  /* ---------------- Coming Soon strip ---------------- */

  function renderComingSoonStrip(){

    var strip = document.getElementById("soonStrip");

    if(!strip){
      return;
    }

    strip.innerHTML = "";

    comingSoon.forEach(function(c, i){

      var el = document.createElement("div");

      el.className = "strip-card";

      var media = hasPhoto(c.poster)

        ? '<img src="'+c.poster+
          '" alt="'+c.title+
          ' poster" loading="lazy" style="'+IMG_STYLE+'">'

        : posterSvg(i+3, c.title) +
          '<span>'+c.title+'</span>';


      el.innerHTML =
        '<div class="strip-poster">'+
          media+
        '</div>'+
        '<div class="strip-date">'+
          'Opens '+c.date+
        '</div>';

      strip.appendChild(el);

    });

  }


  /* =========================================================
     START
     ========================================================= */

  renderGrid();
  renderComingSoonStrip();
  loadMoviesFromAPI();


  /* ---------------- Footer year ---------------- */

  document.getElementById("year").textContent =
    new Date().getFullYear();

})();
