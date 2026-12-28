(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) root.classList.add("reduce-motion");

  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
      var lbl = navToggle.querySelector(".nav-toggle-label");
      if (lbl) lbl.textContent = open ? "Close" : "Menu";
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function (e) {
        // Mobile: tapping "Services" expands the dropdown instead of closing the menu.
        if (link.classList.contains("nav-dropdown-link") && window.matchMedia("(max-width: 980px)").matches) return;
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Menu");
        var lbl = navToggle.querySelector(".nav-toggle-label");
        if (lbl) lbl.textContent = "Menu";
      });
    });
  }

  // Header dropdowns (Services, About Us): hover/focus opens on desktop (CSS); chevron button toggles on
  // touch/keyboard; on mobile the Services link and chevron expand/collapse the list.
  var mobileNav = window.matchMedia("(max-width: 980px)");
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll(".nav-dropdown"));
  function setDropdown(dd, open) {
    dd.classList.toggle("is-open", open);
    if (open) dd.classList.remove("is-dismissed");
    var btn = dd.querySelector(".nav-dropdown-toggle");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function closeDropdowns(except) {
    dropdowns.forEach(function (dd) {
      if (dd !== except && dd.classList.contains("is-open")) setDropdown(dd, false);
    });
  }
  dropdowns.forEach(function (dd) {
    var btn = dd.querySelector(".nav-dropdown-toggle");
    var link = dd.querySelector(".nav-dropdown-link");
    if (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var open = !dd.classList.contains("is-open");
        closeDropdowns(dd);
        setDropdown(dd, open);
      });
    }
    if (link) {
      link.addEventListener("click", function (e) {
        if (mobileNav.matches) {
          e.preventDefault();
          var open = !dd.classList.contains("is-open");
          closeDropdowns(dd);
          setDropdown(dd, open);
        }
      });
    }
    dd.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && !mobileNav.matches && (e.target === link || e.target === btn)) {
        var first = dd.querySelector(".nav-dropdown-menu a");
        if (first) {
          e.preventDefault();
          setDropdown(dd, true);
          first.focus();
        }
      }
    });
    // Desktop: hovering or focusing one dropdown closes any other open dropdown.
    function closeOtherDropdowns() {
      if (mobileNav.matches) return;
      dropdowns.forEach(function (other) {
        if (other === dd) return;
        var otherActive = other.classList.contains("is-open") || other.matches(":hover") || other.contains(document.activeElement);
        setDropdown(other, false);
        if (otherActive) other.classList.add("is-dismissed");
      });
    }
    dd.addEventListener("mouseenter", function () {
      closeOtherDropdowns();
      dd.classList.remove("is-dismissed");
    });
    dd.addEventListener("focusin", closeOtherDropdowns);
    if (btn) btn.addEventListener("click", function () { dd.classList.remove("is-dismissed"); });

    // Desktop: reset click-toggled / Escape-dismissed state once the pointer or focus leaves.
    dd.addEventListener("mouseleave", function () {
      if (mobileNav.matches) return;
      setDropdown(dd, false);
      if (!dd.contains(document.activeElement)) dd.classList.remove("is-dismissed");
    });
    dd.addEventListener("focusout", function (e) {
      if (mobileNav.matches || dd.contains(e.relatedTarget)) return;
      setDropdown(dd, false);
      if (!dd.matches(":hover")) dd.classList.remove("is-dismissed");
    });
  });
  if (dropdowns.length) {
    document.addEventListener("click", function (e) {
      dropdowns.forEach(function (dd) {
        if (!dd.contains(e.target)) setDropdown(dd, false);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" && e.key !== "Esc") return;
      var closedDropdown = false;
      dropdowns.forEach(function (dd) {
        var inside = dd.contains(document.activeElement);
        if (dd.classList.contains("is-open") || (!mobileNav.matches && inside)) {
          setDropdown(dd, false);
          if (!mobileNav.matches) dd.classList.add("is-dismissed");
          closedDropdown = true;
          var btn = dd.querySelector(".nav-dropdown-toggle");
          if (inside && btn) btn.focus();
        }
      });
      if (!closedDropdown && nav && navToggle && mobileNav.matches && nav.classList.contains("open")) {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Menu");
        var lbl = navToggle.querySelector(".nav-toggle-label");
        if (lbl) lbl.textContent = "Menu";
        navToggle.focus();
      }
    });
    if (navToggle && nav) {
      navToggle.addEventListener("click", function () {
        if (!nav.classList.contains("open")) closeDropdowns(null);
      });
    }
  }

  document.querySelectorAll(".load-item").forEach(function (el, index) {
    el.style.setProperty("--delay", (index * 90) + "ms");
  });

  document.querySelectorAll(".service-card, .review-card, .trust-grid article").forEach(function (el, index) {
    el.style.setProperty("--delay", ((index % 4) * 90) + "ms");
  });

  function showAllMotionTargets() {
    document.querySelectorAll(".reveal, .load-item").forEach(function (el) {
      el.classList.add("in");
    });
    document.body.classList.add("is-ready");
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    var start = null;
    var duration = 1100;
    function frame(now) {
      if (!start) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    showAllMotionTargets();
  } else {
    requestAnimationFrame(function () {
      document.body.classList.add("is-ready");
    });
    document.querySelectorAll("[data-count]").forEach(animateCount);
  }

  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) el.classList.add("in");
      else observer.observe(el);
    });
  }

  var progressBar = document.getElementById("scroll-progress-bar");
  var heroImage = document.querySelector(".hero-media img");
  var floatPhoto = document.querySelector(".photo-float");
  var ticking = false;

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    if (progressBar) progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    if (!reduceMotion) {
      if (heroImage) heroImage.style.translate = "0 " + Math.min(window.scrollY * 0.18, 80) + "px";
      if (floatPhoto) {
        var rect = floatPhoto.getBoundingClientRect();
        var offset = (window.innerHeight / 2 - rect.top) * 0.04;
        floatPhoto.style.translate = "0 " + offset.toFixed(1) + "px";
      }
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  function bindPreviewForm(form) {
    if (!form) return;
    var note = form.querySelector(".form-note");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = (form.elements.namedItem("name") || {}).value || "";
      var email = (form.elements.namedItem("email") || {}).value || "";
      var phone = (form.elements.namedItem("phone") || {}).value || "";
      var service = (form.elements.namedItem("service") || {}).value || "";
      var message = (form.elements.namedItem("message") || {}).value || "";
      var consent = form.elements.namedItem("consent");
      if (!name.trim() || !email.trim() || !phone.trim() || !service || (consent && !consent.checked)) {
        if (note) note.textContent = "Please complete the required fields.";
        return;
      }
      if (note) note.textContent = "Sending your request…";
      var payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        service: service,
        message: message.trim(),
        _subject: "Gutter Fabricators website request"
      };
      fetch("https://formsubmit.co/ajax/smithgutters@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error("send failed");
        return res.json();
      }).then(function () {
        if (note) note.textContent = "Thanks. Your request was sent to Gutter Fabricators.";
        form.reset();
      }).catch(function () {
        var body = "Name: " + name.trim() + "\nEmail: " + email.trim() + "\nPhone: " + phone.trim() + "\nService: " + service + (message.trim() ? "\nMessage: " + message.trim() : "");
        window.location.href = "mailto:smithgutters@gmail.com?subject=" + encodeURIComponent("Gutter Fabricators website request") + "&body=" + encodeURIComponent(body);
        if (note) note.textContent = "Your email app should open with this request addressed to smithgutters@gmail.com.";
      });
    });
  }
  bindPreviewForm(document.getElementById("hero-form"));
  bindPreviewForm(document.getElementById("quote-form"));

  var MEMPHIS = { lat: 35.1495, lon: -90.049, label: "Memphis, TN" };
  var placeEl = document.getElementById("wx-place");
  var sourceEl = document.getElementById("wx-source");
  var tempEl = document.getElementById("wx-temp");
  var descEl = document.getElementById("wx-desc");
  var iconEl = document.getElementById("wx-icon");
  var daysEl = document.getElementById("wx-days");
  var noteEl = document.getElementById("wx-note-text") || document.getElementById("wx-note");

  function weatherKind(text) {
    var t = (text || "").toLowerCase();
    if (t.indexOf("snow") !== -1 || t.indexOf("sleet") !== -1 || t.indexOf("ice") !== -1 || t.indexOf("flurr") !== -1) return "snow";
    if (t.indexOf("thunder") !== -1 || t.indexOf("storm") !== -1) return "storm";
    if (t.indexOf("rain") !== -1 || t.indexOf("shower") !== -1 || t.indexOf("drizzle") !== -1) return "rain";
    if (t.indexOf("fog") !== -1 || t.indexOf("haze") !== -1 || t.indexOf("mist") !== -1) return "fog";
    if (t.indexOf("partly") !== -1 || t.indexOf("mostly sunny") !== -1 || t.indexOf("mostly clear") !== -1) return "partly";
    if (t.indexOf("cloud") !== -1 || t.indexOf("overcast") !== -1) return "cloud";
    return "sun";
  }

  function weatherIcon(text) {
    var kind = weatherKind(text);
    var sun = '<circle cx="12" cy="12" r="4.2" fill="#f0b429"/><g stroke="#f0b429" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></g>';
    var cloud = '<path d="M7.2 18.2h9.1a3.6 3.6 0 0 0 .4-7.2 5.1 5.1 0 0 0-9.7-1.3A3.7 3.7 0 0 0 7.2 18.2z" fill="#8aa0bd" stroke="#5d7394" stroke-width="1.2" stroke-linejoin="round"/>';
    var body = {
      sun: sun,
      partly: '<circle cx="9" cy="9" r="3.3" fill="#f0b429"/><g stroke="#f0b429" stroke-width="1.6" stroke-linecap="round"><path d="M9 2.8v1.7M3.2 9h1.7M4.8 4.8l1.2 1.2M13.2 4.8l-1.2 1.2"/></g><path d="M8.4 19h8.4a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-8.9-1.1A3.4 3.4 0 0 0 8.4 19z" fill="#d5deea" stroke="#5d7394" stroke-width="1.2" stroke-linejoin="round"/>',
      cloud: cloud,
      fog: '<path d="M7.4 13.2h8.8a3.3 3.3 0 0 0 .3-6.6 4.8 4.8 0 0 0-9.1-1.1A3.4 3.4 0 0 0 7.4 13.2z" fill="#c5d0df" stroke="#6d819c" stroke-width="1.2" stroke-linejoin="round"/><g stroke="#6d819c" stroke-width="1.7" stroke-linecap="round"><path d="M5 16.4h14M7 19.4h10"/></g>',
      rain: cloud + '<g stroke="#2f6fb8" stroke-width="1.7" stroke-linecap="round"><path d="M9 19.4l-1 2.2M12.4 19.4l-1 2.2M15.8 19.4l-1 2.2"/></g>',
      storm: cloud + '<path d="M12.6 17.6l-2.4 3.3h2.1l-1 2.6 3.4-4.1h-2.2l1.1-1.8z" fill="#f0b429" stroke="#c48a12" stroke-width="0.6" stroke-linejoin="round"/>',
      snow: cloud + '<g fill="#4f7fb5"><circle cx="9" cy="20.4" r="1"/><circle cx="12.3" cy="21.2" r="1"/><circle cx="15.6" cy="20.4" r="1"/></g>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (body[kind] || body.sun) + '</svg>';
  }

  function gutterNote(period) {
    var text = ((period && period.shortForecast) || "").toLowerCase();
    var temp = period && typeof period.temperature === "number" ? period.temperature : null;
    if (text.indexOf("rain") !== -1 || text.indexOf("shower") !== -1 || text.indexOf("thunder") !== -1) {
      return "Rain is in the forecast. Clear gutters and downspouts help move water away from the house. Call (901) 590-9851 if you need service.";
    }
    if ((temp !== null && temp <= 32) || text.indexOf("freez") !== -1 || text.indexOf("snow") !== -1 || text.indexOf("ice") !== -1) {
      return "Cold weather can expose sagging gutters and ice backup. Call (901) 590-9851 if something looks wrong.";
    }
    return "A dry stretch is a good time to schedule gutter cleaning, repairs, or guards. Call (901) 590-9851.";
  }

  function showForecast(lat, lon, sourceLabel) {
    var pointUrl = "https://api.weather.gov/points/" + lat.toFixed(4) + "," + lon.toFixed(4);
    return fetch(pointUrl, { headers: { Accept: "application/geo+json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("points");
        return response.json();
      })
      .then(function (point) {
        var rel = point.properties && point.properties.relativeLocation && point.properties.relativeLocation.properties;
        var place = rel && rel.city && rel.state ? rel.city + ", " + rel.state : MEMPHIS.label;
        if (placeEl) placeEl.textContent = place;
        if (sourceEl) sourceEl.textContent = sourceLabel;
        return fetch(point.properties.forecast, { headers: { Accept: "application/geo+json" } });
      })
      .then(function (response) {
        if (!response.ok) throw new Error("forecast");
        return response.json();
      })
      .then(function (forecast) {
        var periods = (forecast.properties && forecast.properties.periods) || [];
        if (!periods.length) throw new Error("empty");
        var current = periods[0];
        if (tempEl) tempEl.textContent = current.temperature + "°" + (current.temperatureUnit || "F");
        if (descEl) descEl.textContent = current.shortForecast || current.name;
        if (iconEl) iconEl.innerHTML = weatherIcon(current.shortForecast);
        if (noteEl) noteEl.textContent = gutterNote(current);
        if (daysEl) {
          var dayPeriods = periods.filter(function (period) { return period.isDaytime; }).slice(0, 3);
          if (dayPeriods.length < 3) dayPeriods = periods.slice(0, 3);
          daysEl.innerHTML = dayPeriods.map(function (period) {
            return '<div class="wx-day"><small>' + period.name + "</small><span>" + weatherIcon(period.shortForecast) + "</span><b>" + period.temperature + "°</b><em>" + (period.shortForecast || "") + "</em></div>";
          }).join("");
        }
      });
  }

  function fallbackMemphis(reason) {
    showForecast(MEMPHIS.lat, MEMPHIS.lon, reason || "Showing the Memphis, TN forecast from the National Weather Service.")
      .catch(function () {
        if (placeEl) placeEl.textContent = MEMPHIS.label;
        if (sourceEl) sourceEl.textContent = "The National Weather Service forecast could not be loaded right now.";
        if (descEl) descEl.textContent = "Forecast unavailable";
        if (tempEl) tempEl.textContent = "—";
      });
  }

  // Homepage county tabs (Cities we serve)
  (function () {
    var tablist = document.querySelector(".county-tabs[role='tablist']");
    if (!tablist) return;
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll("[role='tab']"));
    var map = document.querySelector(".area-map-layout .area-map");
    function activate(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          panel.classList.toggle("is-active", on);
          if (on) panel.removeAttribute("hidden");
          else panel.setAttribute("hidden", "");
        }
      });
      if (map) map.setAttribute("data-active-county", tab.id.replace("county-tab-", ""));
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { activate(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          activate(next, true);
        }
      });
    });
    var initial = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    activate(initial, false);
  })();

  if (!document.getElementById("weather")) return;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function (position) {
        showForecast(
          position.coords.latitude,
          position.coords.longitude,
          "Using your location for the National Weather Service forecast."
        ).catch(function () {
          fallbackMemphis("Showing the Memphis, TN forecast.");
        });
      },
      function () {
        fallbackMemphis("Showing the Memphis, TN forecast.");
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 600000 }
    );
  } else {
    fallbackMemphis("Showing the Memphis, TN forecast.");
  }

})();
