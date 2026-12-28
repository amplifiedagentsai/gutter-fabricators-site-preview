/* Interactive Tools & Navigation for Gutter Fabricators Service Pages */
(function () {
  // Smooth quote form prefill helper
  function prefillQuote(serviceValue, noteText) {
    var form = document.getElementById("quote-form") || document.getElementById("hero-form");
    if (!form) return;
    var select = form.querySelector('select[name="service"]');
    if (select && serviceValue) {
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].text.toLowerCase().indexOf(serviceValue.toLowerCase()) !== -1) {
          select.selectedIndex = i;
          break;
        }
      }
    }
    var msg = form.querySelector('textarea[name="message"]');
    if (msg && noteText) {
      msg.value = noteText;
    }
    var target = document.getElementById("quote") || form;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-prefill-service]");
    if (!btn) return;
    e.preventDefault();
    prefillQuote(
      btn.getAttribute("data-prefill-service") || "",
      btn.getAttribute("data-prefill-note") || ""
    );
  });

  // Generic Tab Switcher
  document.querySelectorAll("[data-tabs]").forEach(function (wrap) {
    var btns = wrap.querySelectorAll(".svc-tab-btn");
    var panels = wrap.querySelectorAll(".svc-tab-panel");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tab");
        btns.forEach(function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        panels.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-panel") === id);
        });
      });
    });
  });

  // Generic Interactive Selector / Diagnostic Tool
  document.querySelectorAll("[data-tool]").forEach(function (tool) {
    var mode = tool.getAttribute("data-tool");
    var outKicker = tool.querySelector("[data-res-kicker]");
    var outTitle = tool.querySelector("[data-res-title]");
    var outBody = tool.querySelector("[data-res-body]");
    var outList = tool.querySelector("[data-res-list]");
    var outCta = tool.querySelector("[data-res-cta]");
    var outLink = tool.querySelector("[data-res-link]");

    function setBullets(items) {
      if (!outList) return;
      outList.innerHTML = items.map(function (it) { return "<li>" + it + "</li>"; }).join("");
    }

    // Single-choice chip groups & multi-choice chip groups
    tool.querySelectorAll(".svc-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var group = chip.closest("[data-group]");
        var multi = group && group.getAttribute("data-multi") === "true";
        if (multi) {
          var next = chip.getAttribute("aria-pressed") !== "true";
          chip.setAttribute("aria-pressed", next ? "true" : "false");
          chip.classList.toggle("active", next);
        } else if (group) {
          group.querySelectorAll(".svc-chip").forEach(function (c) {
            c.setAttribute("aria-pressed", c === chip ? "true" : "false");
            c.classList.toggle("active", c === chip);
          });
        }
        update();
      });
    });

    function getVal(groupName) {
      var g = tool.querySelector('[data-group="' + groupName + '"]');
      if (!g) return "";
      var active = g.querySelector('.svc-chip[aria-pressed="true"]');
      return active ? active.getAttribute("data-val") : "";
    }

    function getMulti(groupName) {
      var g = tool.querySelector('[data-group="' + groupName + '"]');
      if (!g) return [];
      return Array.prototype.slice
        .call(g.querySelectorAll('.svc-chip[aria-pressed="true"]'))
        .map(function (c) { return c.getAttribute("data-val"); });
    }

    function update() {
      if (mode === "service-finder") {
        var symptom = getVal("symptom");
        var map = {
          overflow: {
            kicker: "Recommended starting point",
            title: "Gutter Cleaning & Pitch Inspection",
            body: "Overflowing water usually starts with compacted leaves, roof grit, or a downspout clog—sometimes paired with a low spot in the run.",
            bullets: [
              "Full debris removal and downspout flush",
              "Check pitch, hangers, and corner miters while on the ladder",
              "Optional leaf guard estimate if trees overhang the roofline"
            ],
            service: "Gutter Cleaning",
            note: "Service Finder result: Gutters are overflowing during rain. Looking for cleaning and an inspection.",
            href: "../gutter-cleaning-services/",
            linkText: "Explore Gutter Cleaning"
          },
          leaking: {
            kicker: "Recommended starting point",
            title: "Gutter Repair & Fascia Check",
            body: "Sagging runs, dripping corners, or separated downspouts let water soak fascia boards and pool beside your foundation.",
            bullets: [
              "Reseal leaking seams, end caps, and corner miters",
              "Re-secure loose hangers and restore proper drainage slope",
              "Inspect fascia and soffit for hidden moisture damage"
            ],
            service: "Gutter Repairs",
            note: "Service Finder result: Seeing leaks, sagging, or loose sections. Requesting a repair estimate.",
            href: "../gutter-repair-services/",
            linkText: "Explore Gutter Repairs"
          },
          aging: {
            kicker: "Recommended starting point",
            title: "Custom Seamless Gutter Installation",
            body: "When older sectional gutters have multiple failing seams, rust, or undersized capacity, custom-cut seamless gutters deliver long-term protection.",
            bullets: [
              "Fabricated on-site to the exact lengths of your home",
              "Fewer seams mean far fewer leak points in Mid-South storms",
              "Color-matched aluminum and properly sized downspouts"
            ],
            service: "New Gutter Installation",
            note: "Service Finder result: Interested in replacing aging gutters with custom seamless gutters.",
            href: "../gutter-installation/",
            linkText: "Explore Gutter Installation"
          },
          leaves: {
            kicker: "Recommended starting point",
            title: "Gutter Leaf Guards or Gutter Helmet®",
            body: "Stop climbing ladders every fall and spring. We match guard systems to your exact tree canopy—hardwood leaves, maple seeds, or pine needles.",
            bullets: [
              "Black-on-Black 18-mesh, Stainless Steel micro-mesh, or Tiny Hole Black",
              "Licensed Gutter Helmet® dealer for solid-cover protection",
              "Installed over cleaned, properly pitched gutters"
            ],
            service: "Gutter Guards",
            note: "Service Finder result: Looking to stop frequent leaf clogs with gutter guards or Gutter Helmet.",
            href: "../gutter-leaf-guards/",
            linkText: "Compare Gutter Guards"
          },
          behind: {
            kicker: "Recommended starting point",
            title: "Gutter Flashing Installation & Repair",
            body: "Water sneaking between the roof edge and the back of the gutter causes fascia rot and soffit staining even when gutters aren't clogged.",
            bullets: [
              "Installs custom gutter apron / drip-edge flashing",
              "Directs roof runoff cleanly into the trough instead of behind it",
              "Protects fascia boards, soffits, and exterior walls"
            ],
            service: "Gutter Repairs",
            note: "Service Finder result: Water appears to be running behind the gutters. Need a flashing inspection.",
            href: "../gutter-flashing/",
            linkText: "Explore Gutter Flashing"
          }
        };
        var rec = map[symptom] || map.overflow;
        outKicker.textContent = rec.kicker;
        outTitle.textContent = rec.title;
        outBody.textContent = rec.body;
        setBullets(rec.bullets);
        if (outCta) {
          outCta.setAttribute("data-prefill-service", rec.service);
          outCta.setAttribute("data-prefill-note", rec.note);
        }
        if (outLink) {
          outLink.setAttribute("href", rec.href);
          outLink.textContent = rec.linkText;
        }
      } else if (mode === "install-selector") {
        var stories = getVal("stories") || "1-story";
        var roof = getVal("roof") || "standard";
        var guard = getVal("guard") || "none";
        var isSixInch = roof === "steep" || stories === "2-story-large";
        outKicker.textContent = "Recommended Seamless System";
        outTitle.textContent = isSixInch
          ? "6-Inch High-Capacity Seamless Gutters"
          : "5-Inch Custom-Cut Seamless Gutters";
        outBody.textContent = isSixInch
          ? "Steeper pitches, large roof valleys, and multi-story eaves shed heavy Memphis downpours fast—6-inch gutters with oversized downspouts prevent overshooting."
          : "For standard Mid-South rooflines, 5-inch seamless aluminum gutters fabricated on-site provide clean curb appeal and reliable drainage.";
        var list = [
          "Custom-formed on-site to match your exact fascia runs",
          "Hidden heavy-duty hangers spaced for Mid-South storm loads",
          isSixInch ? "Oversized 3x4 downspouts recommended at high-volume valleys" : "Strategic downspout placement to move water away from foundation",
          guard === "helmet"
            ? "Paired with Gutter Helmet® solid-cover protection"
            : guard === "mesh"
            ? "Paired with Black-on-Black or Stainless Micro-Mesh leaf guards"
            : "Ready for optional leaf guards now or in the future"
        ];
        setBullets(list);
        if (outCta) {
          outCta.setAttribute("data-prefill-service", "New Gutter Installation");
          outCta.setAttribute(
            "data-prefill-note",
            "Seamless Gutter Selector: " + stories + " home, " + roof + " roof, guard preference: " + guard + "."
          );
        }
      } else if (mode === "repair-diagnostic") {
        var issues = getMulti("issues");
        var count = issues.length;
        var hasFascia = issues.indexOf("fascia") !== -1 || issues.indexOf("sagging") !== -1;
        if (count === 0) {
          outKicker.textContent = "Select symptoms on the left";
          outTitle.textContent = "Tap any gutter issue you notice";
          outBody.textContent = "Select one or more signs to see urgency and what our Arlington technicians check first.";
          setBullets([
            "Free on-site inspection and honest repair-vs-replace advice",
            "Locally owned, bonded, and insured Mid-South crew"
          ]);
        } else if (hasFascia || count >= 3) {
          outKicker.textContent = "Priority Inspection Recommended";
          outTitle.textContent = "Active Water-Damage Risk (" + count + " signs selected)";
          outBody.textContent = "Multiple failure points or sagging/fascia symptoms allow rainwater to soak wood trim and pool near your foundation during the next storm.";
          setBullets([
            "Check fascia & soffit wood integrity before re-fastening hangers",
            "Re-pitch sagging runs and seal leaking corners/miters",
            "Evaluate whether targeted repair or section replacement saves more long-term"
          ]);
        } else {
          outKicker.textContent = "Targeted Repair Likely";
          outTitle.textContent = "Fixable Local Issue (" + count + " sign" + (count > 1 ? "s" : "") + " selected)";
          outBody.textContent = "Catching isolated leaks, loose elbows, or minor pitch issues early keeps your existing gutter system working without full replacement.";
          setBullets([
            "Reseal dripping miters, seams, and end caps",
            "Tighten or upgrade loose fasteners and downspout brackets",
            "Water-flow test to confirm clean drainage away from the house"
          ]);
        }
        if (outCta) {
          outCta.setAttribute("data-prefill-service", "Gutter Repairs");
          outCta.setAttribute(
            "data-prefill-note",
            "Repair Diagnostic symptoms selected: " + (issues.length ? issues.join(", ") : "General inspection") + "."
          );
        }
      } else if (mode === "cleaning-planner") {
        var trees = getVal("trees") || "moderate";
        var guards = getVal("guards") || "no-guards";
        if (guards === "has-guards") {
          outKicker.textContent = "Annual Checkup Schedule";
          outTitle.textContent = "1x Per Year Surface & Downspout Check";
          outBody.textContent = "Even guarded gutters benefit from a quick annual check to clear roof-valley grit and verify downspouts flow freely.";
          setBullets([
            "Late Fall: Brush off roof-valley buildup & check downspout outlets",
            "After major storms: Visual ground check for branches or overflow"
          ]);
        } else if (trees === "heavy") {
          outKicker.textContent = "High-Canopy Mid-South Schedule";
          outTitle.textContent = "3x–4x Per Year (Spring, Summer, Late Fall)";
          outBody.textContent = "Heavy oak, maple, sweetgum, and pine canopies in Memphis & Arlington fill open gutters quickly—especially during spring tassels and November leaf drop.";
          setBullets([
            "Late Spring: Clear oak tassels, maple helicopters, and pollen",
            "Mid-Summer: Prep for intense Mid-South thunderstorm downpours",
            "Late Fall (Nov/Dec): Full leaf removal before winter freezes",
            "Tip: Ask about leaf guards to cut this back dramatically"
          ]);
        } else if (trees === "moderate") {
          outKicker.textContent = "Standard Memphis Home Schedule";
          outTitle.textContent = "2x Per Year (Spring & Late Fall)";
          outBody.textContent = "Most Shelby, Tipton, and DeSoto County homes stay clear with two thorough cleanings timed around spring pollen and fall leaves.";
          setBullets([
            "Spring (April/May): Remove winter twigs, seed pods, and shingle grit",
            "Late Fall (Nov/Dec): Clear fallen leaves before winter rain & freeze-thaw",
            "Includes full downspout flush and hanger visual check"
          ]);
        } else {
          outKicker.textContent = "Low-Canopy Schedule";
          outTitle.textContent = "1x–2x Per Year (Late Fall + Spring Check)";
          outBody.textContent = "Even without overhanging limbs, windblown leaves, shingle granules, and bird nests accumulate in downspouts over the year.";
          setBullets([
            "Late Fall: Full trough cleaning and downspout flush",
            "Spring: Quick flow check before heavy summer storms"
          ]);
        }
        if (outCta) {
          outCta.setAttribute("data-prefill-service", "Gutter Cleaning");
          outCta.setAttribute(
            "data-prefill-note",
            "Cleaning Schedule Planner: " + trees + " tree canopy, " + guards + ". Requesting a cleaning quote."
          );
        }
      } else if (mode === "guard-matcher") {
        var debris = getVal("debris") || "hardwood";
        var mapG = {
          pine: {
            kicker: "Best Match for Pine Needles",
            title: "Stainless Steel Micro-Mesh Guard",
            body: "Fine stainless micro-mesh blocks narrow pine needles and roof grit while sitting cleanly without disturbing your shingles.",
            bullets: [
              "Engineered specifically for pine-heavy Mid-South lots",
              "Micro-mesh top liner keeps tiny needles out of the trough",
              "Fits virtually any home style without impeding shingles"
            ]
          },
          hardwood: {
            kicker: "Best All-Around Mid-South Match",
            title: "Black-on-Black 18-Mesh Aluminum Guard",
            body: "Powder-coated expanded metal base with an 18-mesh aluminum screen—built to stop maple seeds, oak tassels, and heavy hardwood leaves.",
            bullets: [
              "Fits slate, shake, flat, tile, shingle, or metal roofs",
              "Blocks oak tassels, maple helicopters, and twigs",
              "Low-profile black finish blends cleanly along the roofline"
            ]
          },
          budget: {
            kicker: "Best Budget-Friendly Protection",
            title: "Tiny Hole Black Perforated Guard",
            body: "Dependable, affordable protection that blocks standard leaves and debris so storms drain smoothly without frequent ladder climbs.",
            bullets: [
              "Cost-effective upgrade for existing seamless gutters",
              "Perforated black aluminum blocks leaves and twigs",
              "Great fit for moderate-tree neighborhoods"
            ]
          },
          solid: {
            kicker: "Maximum Solid-Cover Protection",
            title: "Gutter Helmet® Surface-Tension System",
            body: "Prefer a solid hood with no screen openings at all? As a licensed Gutter Helmet® dealer, we install America's #1 solid gutter cover.",
            bullets: [
              "Patented nose-forward design sheds leaves while rainwater clings in",
              "Installed by trained local Gutter Fabricators technicians",
              "Ideal for homeowners wanting maximum low-maintenance protection"
            ]
          }
        };
        var gRec = mapG[debris] || mapG.hardwood;
        outKicker.textContent = gRec.kicker;
        outTitle.textContent = gRec.title;
        outBody.textContent = gRec.body;
        setBullets(gRec.bullets);
        if (outCta) {
          outCta.setAttribute("data-prefill-service", "Gutter Guards");
          outCta.setAttribute("data-prefill-note", "Guard Matcher result: Interested in " + gRec.title + ".");
        }
      } else if (mode === "flashing-checker") {
        var signs = getMulti("flashing-signs");
        var n = signs.length;
        if (n === 0) {
          outKicker.textContent = "Check your roofline";
          outTitle.textContent = "Tap any signs you've noticed";
          outBody.textContent = "Gutter flashing sits behind the gutter along the roof edge—damage often shows up on fascia paint or soffits first.";
          setBullets([
            "Closes the gap between roof decking and gutter back wall",
            "Stops capillary water creep from rotting wood fascia"
          ]);
        } else {
          outKicker.textContent = n >= 2 ? "High Likelihood of Flashing Gap" : "Worth Inspecting";
          outTitle.textContent = n + " Roofline Warning Sign" + (n > 1 ? "s" : "") + " Detected";
          outBody.textContent = n >= 2
            ? "Multiple signs point to water slipping behind the gutter trough. Installing proper gutter apron / drip-edge flashing stops hidden fascia and soffit rot."
            : "Even one sign of water behind the gutter is worth checking before wood fascia softens or stains spread.";
          setBullets([
            "Inspect roof-to-gutter gap and existing drip edge",
            "Install corrosion-resistant aluminum gutter flashing",
            "Verify gutter hanger attachment and fascia wood condition"
          ]);
        }
        if (outCta) {
          outCta.setAttribute("data-prefill-service", "Gutter Repairs");
          outCta.setAttribute(
            "data-prefill-note",
            "Flashing Checker signs selected: " + (signs.length ? signs.join(", ") : "Flashing inspection") + "."
          );
        }
      }
    }

    update();
  });

  // Active section highlight in sticky subnav
  var subnavLinks = Array.prototype.slice.call(document.querySelectorAll(".svc-subnav a[href^='#']:not(.svc-subnav-cta)"));
  if (subnavLinks.length && "IntersectionObserver" in window) {
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = "#" + entry.target.id;
          subnavLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    subnavLinks.forEach(function (a) {
      var target = document.querySelector(a.getAttribute("href"));
      if (target) obs.observe(target);
    });
  }
})();
