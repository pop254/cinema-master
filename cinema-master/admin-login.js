(function(){
  "use strict";
  var API_BASE = window.location.protocol === "file:" ? "http://localhost:3000/api" : "/api";
  var form = document.getElementById("loginForm");
  var error = document.getElementById("loginError");
  fetch(API_BASE + "/admin/session", {credentials:"same-origin"}).then(function(response){ if(response.ok) window.location.href = "/admin"; });
  form.addEventListener("submit", function(event){
    event.preventDefault();
    error.textContent = "";
    var button = form.querySelector("button");
    button.disabled = true;
    fetch(API_BASE + "/admin/login", {method:"POST", credentials:"same-origin", headers:{"Content-Type":"application/json"}, body:JSON.stringify({username:document.getElementById("username").value,password:document.getElementById("password").value})})
      .then(function(response){ return response.json().then(function(body){ if(!response.ok) throw new Error(body.error || "Login failed"); return body; }); })
      .then(function(){ window.location.href = "/admin"; })
      .catch(function(loginError){ error.textContent = loginError.message; button.disabled = false; });
  });
})();
