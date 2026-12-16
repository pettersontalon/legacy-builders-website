/* =========================================================================
   Legacy Builders · shared data, placeholder artwork and interactions
   Every page loads this file. Each block below only runs when its markup is
   on the page, so the homepage, floor plans, site plan and move-in ready
   pages all read the same plan, lot and home data.
   ========================================================================= */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var params = new URLSearchParams(window.location.search);
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var sitePlan = null;   // set when the interactive site plan is on the page
  var modal = null;      // the floor plan dialog, created on first use

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(n) { return "$" + n.toLocaleString("en-US"); }
  function num(n) { return n.toLocaleString("en-US"); }
  function rn(n) { return Math.round(n * 100) / 100; }
  function pt(x, y) { return rn(x) + " " + rn(y); }
  function titleCase(s) { return s.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); }
  function shortName(p) { return p.n.replace("The ", ""); }
  function scrollToEl(el) { if (el) el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }

  // Build one self-closing SVG element from an attribute map (numbers are rounded)
  function el(tag, attrs) {
    var s = "<" + tag;
    for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] === null || attrs[k] === undefined) continue;
      s += " " + k + '="' + (typeof attrs[k] === "number" ? rn(attrs[k]) : attrs[k]) + '"';
    }
    return s + "/>";
  }

  // SVG presentation attributes can't take var(); move themed fill/stroke into a style attribute
  function themed(markup) {
    return markup.replace(/<(\w+)((?:\s[^>]*?)?)(\/?)>/g, function (m, tag, attrs, close) {
      var css = [];
      attrs = attrs.replace(/\s(fill|stroke)="(var\([^"]+\))"/g, function (_, k, v) { css.push(k + ":" + v); return ""; });
      return css.length ? "<" + tag + attrs + ' style="' + css.join(";") + '"' + close + ">" : m;
    });
  }

  /* ---------- Data: the team's floor plans (plans 1-12 and the duplex) ---------- */
  // code = the plan's label on the site plan map; cat = its home type (same names as the site plan legend);
  // office: true = the plan has an office (the "Includes office" filter on the Floor Plans page).
  // Sizes, bedrooms and baths come from the team's plan sheet; exteriors are described from the renderings.
  var PLANS = [
    { id: "1", code: "1", n: "The Prairie", cat: "3-Bed 3-Bath", sf: 1871, price: 396750, bd: 3, ba: 3, gar: 2, office: true, img: "images/plan-1-front.webp",
      floors: [{ label: "First floor", img: "images/plan-1-first-floor.png" }, { label: "Second floor", img: "images/plan-1-second-floor.png" }],
      rooms: [["First floor", "Great room, kitchen with an island, dining room, pantry, bathroom, foyer and two-car garage"],
              ["Second floor", "Primary suite with a walk-in closet and bathroom, bedrooms 2 and 3, an office and a second bathroom"]],
      d: "A two-story plan with a brick and stone exterior, a covered front porch with wood posts and a two-car garage." },
    { id: "2", code: "2", n: "The Summit", cat: "4-Bed 3-Bath", sf: 2455, price: 473750, bd: 4, ba: 3, gar: 2, img: "images/plan-2-front.webp", side: "images/plan-2-side.webp",
      floors: [{ label: "First floor", img: "images/plan-2-first-floor.png" }, { label: "Second floor", img: "images/plan-2-second-floor.png" }],
      rooms: [["First floor", "Great room, dining area, kitchen with an island, a bedroom, foyer, powder room and two-car garage"],
              ["Second floor", "Master bedroom with a master bath and walk-in closet, three more bedrooms, a bath, a utility room and a linen closet"]],
      d: "A two-story plan with a brick exterior, stacked stone gables and a two-car garage." },
    { id: "3", code: "3", n: "The Bluebonnet", cat: "4-Bed 3-Bath", sf: 1825, price: 392500, bd: 4, ba: 3, gar: 2, img: "images/plan-3.webp",
      floors: [{ label: "First floor", img: "images/plan-3-first-floor.png" }, { label: "Second floor", img: "images/plan-3-second-floor.png" }],
      rooms: [["First floor", "Living room, dining room, kitchen, washer/dryer, half bath, foyer and two-car garage"],
              ["Second floor", "Master bedroom with a master bath and walk-in closet, bedrooms 2, 3 and 4, a loft and a third bath"]],
      d: "A two-story plan with a brick and stone exterior, a covered glass entry and a two-car garage." },
    { id: "4", code: "4", n: "The Meadow", cat: "4-Bed 3-Bath", sf: 2152, price: 434750, bd: 4, ba: 3, gar: 2, img: "images/plan-4.webp",
      floors: [{ label: "First floor", img: "images/plan-4-first-floor.png" }, { label: "Second floor", img: "images/plan-4-second-floor.png" }],
      rooms: [["First floor", "Great room, dining area, kitchen with an island, foyer, coat closet, powder room, front porch, covered back porch and two-car garage"],
              ["Second floor", "Master bedroom with a master bath and walk-in closet, bedrooms 2, 3 and 4, a second bath, a utility room and a linen closet"]],
      d: "A two-story plan with a brick and stone exterior, a covered entry with a wood post and a two-car garage." },
    { id: "5", code: "5", n: "The Crest", cat: "3-Bed 3-Bath", sf: 1821, price: 391500, bd: 3, ba: 3, gar: 2, img: "images/plan-5.webp",
      floors: [{ label: "First floor", img: "images/plan-5-first-floor.png" }, { label: "Second floor", img: "images/plan-5-second-floor.png" }],
      rooms: [["First floor", "Great room, dining area, kitchen with an island, pantry, storage, coat closet, powder room and two-car garage"],
              ["Second floor", "Primary bedroom with a primary bath and walk-in closet, a family room, bedrooms 2 and 3, a bath with a separate vanity, laundry and a utility room"]],
      d: "A two-story plan with a stone and light brick exterior, a covered entry with a wood post and a two-car garage." },
    { id: "6", code: "6", n: "The Vista", cat: "3-Bed 3-Bath", sf: 2281, price: 451750, bd: 3, ba: 3, gar: 2, office: true, img: "images/plan-6-front.webp",
      floors: [{ label: "First floor", img: "images/plan-6-first-floor.png" }, { label: "Second floor", img: "images/plan-6-second-floor.png" }],
      rooms: [["First floor", "Living/dining room, kitchen with an island, pantry, restroom, office, mudroom, porch and two-car garage"]],
      d: "A two-story plan with a stone and brick exterior and a second-floor balcony over the two-car garage." },
    { id: "7", code: "7", n: "The Fieldstone", cat: "3-Bed 3-Bath", sf: 1751, price: 381750, bd: 3, ba: 3, gar: 2, office: true, img: "images/plan-7.webp",
      floors: [{ label: "First floor", img: "images/plan-7-first-floor.png" }, { label: "Second floor", img: "images/plan-7-second-floor.png" }],
      rooms: [["First floor", "Living room, dining room, kitchen, pantry, entry, bath, laundry room, uncovered patio and two-bay garage"],
              ["Second floor", "Master bedroom with a master bath and walk-in closet, bedrooms 2 and 3, an office and a second bath, open to the room below"]],
      d: "A two-story plan with an all-stone exterior, a covered entry with front steps and a two-car garage." },
    { id: "8", code: "8", n: "The Ridgeline", cat: "3-Bed 3-Bath", sf: 1573, price: 358750, bd: 3, ba: 3, gar: 2, office: true, img: "images/plan-8-front.jpg", side: "images/plan-8-side.jpg",
      floors: [{ label: "First floor", img: "images/plan-8-first-floor.png" }, { label: "Second floor", img: "images/plan-8-second-floor.png" }],
      rooms: [["First floor", "Living room, dining area, kitchen with an island, master bedroom with a master bath, walk-in closet and separate W.C., office, bathroom, laundry, storage, entry and two-car garage"],
              ["Second floor", "Bedrooms 2 and 3, a loft, a bathroom and a deck off bedroom 3"]],
      d: "A plan with the master suite on the main floor, a red brick and stone exterior, a covered front porch, a second-floor balcony and a two-car garage." },
    { id: "9", code: "9", n: "The Overlook", cat: "4-Bed 3-Bath", sf: 2430, price: 471500, bd: 4, ba: 3, gar: 2, img: "images/plan-9.webp",
      floors: [{ label: "First floor", img: "images/plan-9-first-floor.png" }, { label: "Second floor", img: "images/plan-9-second-floor.png" }],
      rooms: [["First floor", "Great room, dining room, kitchen with an island, foyer, coat closet, powder room, covered porch and two-car garage"],
              ["Second floor", "Master bedroom with a master bath and walk-in closet, bedrooms 2, 3 and 4, a bathroom, laundry and a linen closet"]],
      d: "A two-story plan with a red brick upper floor over a stone base, carriage-style garage doors and a covered entry." },
    { id: "10", code: "10", n: "The Horizon", cat: "4-Bed 3-Bath", sf: 1896, price: 383000, bd: 4, ba: 3, gar: 2, img: "images/plan-10.webp",
      floors: [{ label: "First floor", img: "images/plan-10-first-floor.png" }, { label: "Second floor", img: "images/plan-10-second-floor.png" }],
      rooms: [["First floor", "Great room, dining area, kitchen with an island, laundry, study, powder room and two-car garage"],
              ["Second floor", "Master suite with a bathroom, bedrooms 2, 3 and 4 and a second bathroom, open to the great room below"]],
      d: "A two-story plan with an all-brick exterior, a covered front porch with wood posts and a two-car garage." },
    { id: "11", code: "11", n: "The Windsong", cat: "3-Bed 3-Bath", sf: 1886, price: 399750, bd: 3, ba: 3, gar: 2, img: "images/plan-11-front.webp",
      floors: [{ label: "First floor", img: "images/plan-11-first-floor.png" }, { label: "Second floor", img: "images/plan-11-second-floor.png" }],
      rooms: [["First floor", "Living room, dining room, kitchen with an island, pantry, bathroom, storage, hall closet and two-car garage"],
              ["Second floor", "Bed 1 with a large closet, beds 2 and 3, two bathrooms, a linen closet and a hall closet"]],
      d: "A two-story plan with an all-brick exterior, an arched front door under a covered entry and a two-car garage." },
    { id: "12", code: "12", n: "The Lone Star", cat: "4-Bed 3-Bath", sf: 2257, price: 447000, bd: 4, ba: 3, gar: 2, office: true, img: "images/plan-op5-front.webp", side: "images/plan-op5-side.webp",
      floors: [{ label: "First floor", img: "images/plan-op5-first-floor.png" }, { label: "Second floor", img: "images/plan-op5-second-floor.png" }],
      rooms: [["First floor", "Great room, casual dining area, kitchen with an island, pantry, half bath, flex room, foyer, entry and two-car garage"],
              ["Second floor", "Primary suite with a primary bath and walk-in closet, bedrooms 2, 3 and 4, bath 2, laundry and a loft"]],
      d: "A two-story plan with a flex room that works as a home office, a light brick exterior with shutters, a timber front porch and a two-car garage." },
    { id: "d", code: "D", n: "The Twin Ridge", cat: "Duplexes", sf: 1596, price: 343250, bd: 3, ba: 3, gar: 2, img: "images/plan-d-front.webp", side: "images/plan-d-front-2.webp", third: "images/plan-d-front-3.webp",
      floors: [{ label: "First floor", img: "images/plan-d-first-floor.png" }, { label: "Second floor", img: "images/plan-d-second-floor.png" }],
      rooms: [["First floor (each home)", "Living and dining area, kitchen with an island, pantry, master bedroom with a bathroom and closets, powder room and two-car garage"],
              ["Second floor (each home)", "Bedrooms 2 and 3 and a bathroom"]],
      d: "Two mirror-image homes side by side, each with its own covered entry and two-car garage, in a stone and light brick exterior. Square footage, beds, baths and garage are per home; the whole building is 3,261 sq ft." }
  ];
  var LAYOUTS = {
    single: { "Main level": [[0,0,52,48,"Great Room"],[52,0,26,30,"Kitchen"],[78,0,22,30,"Dining"],[52,30,26,18,"Laundry"],[0,48,34,52,"Primary Suite"],[34,48,18,24,"Bath"],[34,72,18,28,"Closet"],[78,30,22,35,"Bed 2"],[78,65,22,35,"Bed 3"],[52,48,26,52,"Garage"]] },
    bonus: { "Main level": [[0,0,50,46,"Great Room"],[50,0,28,30,"Kitchen"],[78,0,22,30,"Nook"],[0,46,34,54,"Primary Suite"],[34,46,16,26,"Bath"],[34,72,16,28,"Closet"],[50,30,16,22,"Laundry"],[66,30,34,24,"Bed 2"],[50,52,50,48,"Garage"]],
             "Upper level": [[0,0,58,62,"Bonus Room"],[58,0,42,34,"Bed 4"],[58,34,22,28,"Bath"],[80,34,20,28,"Storage"],[0,62,100,38,"Open to below"]] },
    two: { "Main level": [[0,0,54,52,"Great Room"],[54,0,46,34,"Kitchen"],[54,34,46,18,"Dining"],[0,52,30,48,"Flex / Den"],[30,52,14,22,"Powder"],[30,74,14,26,"Mudroom"],[44,52,56,48,"Garage"]],
           "Upper level": [[0,0,44,54,"Primary Suite"],[44,0,24,28,"Bath"],[44,28,24,26,"Closet"],[68,0,32,48,"Bed 2"],[0,54,32,46,"Bed 3"],[32,54,22,46,"Bath"],[54,54,26,46,"Bed 4"],[80,48,20,52,"Laundry"]] }
  };
  // Each move-in ready home sits on a lot whose home type matches its plan
  // (each home's plan is the plan label of its lot on the site plan)
  // ready = estimated move-in date shown on the home's cards (edit the text in quotes)
  // addr, price and ready can stay as "Insert ... here" until known; type a price as a number, e.g. price: 489900
  // featured: true = also shown on the homepage
  var HOMES = [
    { addr: "412 LAVON RIDGE LN", lot: 18, plan: "12", price: 447000, ready: "Insert date here", featured: true },
    { addr: "436 LAVON RIDGE LN", lot: 22, plan: "3", price: 392500, ready: "Insert date here", featured: true },
    { addr: "219 VIXEN CT", lot: 21, plan: "6", price: 451750, ready: "Insert date here", featured: true },
    // Lots 77-109 (each plan is its lot's plan label on the site plan; 95-106 are duplex lots)
    { lot: 77, plan: "8", addr: "Insert address here", price: 358750, ready: "Insert date here" },
    { lot: 78, plan: "4", addr: "Insert address here", price: 434750, ready: "Insert date here" },
    { lot: 79, plan: "5", addr: "Insert address here", price: 391500, ready: "Insert date here" },
    { lot: 80, plan: "6", addr: "Insert address here", price: 451750, ready: "Insert date here" },
    { lot: 81, plan: "11", addr: "Insert address here", price: 399750, ready: "Insert date here" },
    { lot: 82, plan: "2", addr: "Insert address here", price: 473750, ready: "Insert date here" },
    { lot: 83, plan: "7", addr: "Insert address here", price: 381750, ready: "Insert date here" },
    { lot: 84, plan: "9", addr: "Insert address here", price: 471500, ready: "Insert date here" },
    { lot: 85, plan: "1", addr: "Insert address here", price: 396750, ready: "Insert date here" },
    { lot: 86, plan: "7", addr: "Insert address here", price: 381750, ready: "Insert date here" },
    { lot: 87, plan: "8", addr: "Insert address here", price: 358750, ready: "Insert date here" },
    { lot: 88, plan: "3", addr: "Insert address here", price: 392500, ready: "Insert date here" },
    { lot: 89, plan: "4", addr: "Insert address here", price: 434750, ready: "Insert date here" },
    { lot: 90, plan: "10", addr: "Insert address here", price: 383000, ready: "Insert date here" },
    { lot: 91, plan: "6", addr: "Insert address here", price: 451750, ready: "Insert date here" },
    { lot: 92, plan: "1", addr: "Insert address here", price: 396750, ready: "Insert date here" },
    { lot: 93, plan: "5", addr: "Insert address here", price: 391500, ready: "Insert date here" },
    { lot: 94, plan: "11", addr: "Insert address here", price: 399750, ready: "Insert date here" },
    { lot: 95, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 96, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 97, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 98, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 99, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 100, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 101, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 102, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 103, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 104, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 105, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 106, plan: "d", addr: "Insert address here", price: 343250, ready: "Insert date here" },
    { lot: 107, plan: "8", addr: "Insert address here", price: 358750, ready: "Insert date here" },
    { lot: 108, plan: "12", addr: "Insert address here", price: 447000, ready: "Insert date here" },
    { lot: 109, plan: "2", addr: "Insert address here", price: 473750, ready: "Insert date here" }
  ];

  // Plan filters use the home types
  var STYLES = ["3-Bed 3-Bath", "4-Bed 3-Bath", "Duplexes"];
  // "Model Homes" (chosen by the team): the homepage row, the Floor Plans page row and the "Model home" badge on plan cards
  var FEATURED_PLANS = [{ id: "12" }, { id: "2" }, { id: "8" }];
  function planById(id) { for (var i = 0; i < PLANS.length; i++) if (PLANS[i].id === id) return PLANS[i]; return null; }
  function homeByLot(n) { for (var i = 0; i < HOMES.length; i++) if (HOMES[i].lot === n) return HOMES[i]; return null; }
  // A home's address or price may still read "Insert ... here"
  function isSet(v) { return v != null && v !== "" && !/^Insert /.test(String(v)); }
  function homeTitle(h) { return isSet(h.addr) ? titleCase(h.addr) : "Lot " + h.lot; }
  // Data still marked "Insert … here" shows as "coming soon" on the site; real values show as soon as they're filled in
  function homeStreet(h) { return isSet(h.addr) ? h.addr.replace(/^\d+\s+/, "") : "Address coming soon"; }
  function homePrice(h) { return typeof h.price === "number" ? money(h.price) : isSet(h.price) ? h.price : "Price coming soon"; }
  // [18, 21, 22, 77, 78, 79] -> "18, 21, 22, 77–79"
  function lotRanges(list) {
    var s = list.slice().sort(function (a, b) { return a - b; }), out = [];
    for (var i = 0; i < s.length; i++) {
      var j = i;
      while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
      out.push(j - i >= 2 ? s[i] + "–" + s[j] : s.slice(i, j + 1).join(", "));
      i = j;
    }
    return out.join(", ");
  }

  /* ---------- Site plan map data: Lavon Ridge (generated by .claude/gen-siteplan.js from the CAD layout; edit there, not here) ---------- */
  var MAP_W = 930, MAP_H = 812;
  // Property line, streets, parking, greenspace, pond, amenity building and trees, drawn under the lots
  var MAP_GROUND = [
    '<polygon points="33,22.1 907,27 810.3,523.3 740.3,582.6 740.3,692.5 239.5,692.5 239.5,789.8 22.7,789.8" fill="#F1E8D8" stroke="#D5C4AF" stroke-width="1.5" stroke-linejoin="round"/>',
    '<polygon points="147.3,195.1 765.7,198.5 763.6,209.3 147.3,205.9" fill="#5C5C3B" fill-opacity=".14"/>',
    '<polygon points="318.3,312.4 566.5,313.8 566.3,331 318.1,331" fill="#5C5C3B" fill-opacity=".14"/>',
    '<polygon points="315.8,502 564,502 563.7,521 315.5,521" fill="#5C5C3B" fill-opacity=".14"/>',
    '<polygon points="605.8,315 743.8,315 707.3,503.8 707.3,576.7 602.4,576.7" fill="#5C5C3B" fill-opacity=".14"/>',
    '<polygon points="139.8,742.5 207.3,742.5 207.3,626.7 244.3,626.7 244.3,692.7 239.5,692.7 239.5,789.8 139.2,789.8" fill="#5C5C3B" fill-opacity=".14"/>',
    '<polygon points="749.6,490.8 814.1,503.7 810.3,523.3 747,576.9 747,504.3" fill="#5C5C3B" fill-opacity=".14"/>',
    '<polygon points="23.1,755.8 99.8,755.8 99.8,789.8 22.7,789.8" fill="#5C5C3B" fill-opacity=".14"/>',
    '<path d="M 668 391.3 C 685.5 390.3 701.5 403.3 702 420.8 C 702.5 438.3 693.5 448.3 693 465.8 C 692.5 493.3 691.5 513.3 683 533.3 C 675.5 547.3 660.5 550.8 650.5 548.3 C 638 544.3 628 523.3 621.5 503.3 C 615.5 483.3 615.5 453.3 621.5 430.8 C 628 408.3 648 392.3 668 391.3 Z" fill="#73806B" fill-opacity=".32" stroke="#73806B" stroke-opacity=".5"/>',
    '<polygon points="31.8,96 892.5,101.5 888.1,124.4 31.7,119.6" fill="#DCCDB7"/>',
    '<polygon points="116.7,113.3 139.9,113.3 130.9,789.8 107.7,789.8" fill="#DCCDB7"/>',
    '<polygon points="127,214.3 782,217.8 782,241.4 127,237.2" fill="#DCCDB7"/>',
    '<polygon points="288.1,233.3 311.9,233.3 306.3,605.8 283.2,605.8" fill="#DCCDB7"/>',
    '<polygon points="575.1,233.3 598.7,233.3 593.8,605.8 570.8,605.8" fill="#DCCDB7"/>',
    '<polygon points="304.5,405 589.5,405 589.5,428 304.5,428" fill="#DCCDB7"/>',
    '<polygon points="127,595.5 740.3,595.5 740.3,618.8 127,618.8" fill="#DCCDB7"/>',
    '<path d="M 788.8 115.8 L 813.9 115.8 L 742.6 483.3 Q 738.5 504.3 738.5 523.3 L 738.5 605.8 L 715.8 605.8 L 715.8 523.3 Q 715.8 504.3 719.7 483.3 Z" fill="#DCCDB7"/>',
    '<polygon points="152,236.3 273.8,236.3 273.8,251.8 152,251.8" fill="#DCCDB7"/>',
    '<line x1="159.3" y1="239.3" x2="159.3" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="167" y1="239.3" x2="167" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="174.8" y1="239.3" x2="174.8" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="182.5" y1="239.3" x2="182.5" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="190.3" y1="239.3" x2="190.3" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="197.8" y1="239.3" x2="197.8" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="205.5" y1="239.3" x2="205.5" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="213.3" y1="239.3" x2="213.3" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="220.8" y1="239.3" x2="220.8" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="228.5" y1="239.3" x2="228.5" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="236.3" y1="239.3" x2="236.3" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="244" y1="239.3" x2="244" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="251.8" y1="239.3" x2="251.8" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="259.3" y1="239.3" x2="259.3" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="267" y1="239.3" x2="267" y2="251.3" stroke="#F1E8D8" stroke-width="1"/>',
    '<polygon points="606.6,581.2 690.8,581.2 690.8,597.3 606.6,597.3" fill="#DCCDB7"/>',
    '<line x1="614.3" y1="581.8" x2="614.3" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="622.1" y1="581.8" x2="622.1" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="630.1" y1="581.8" x2="630.1" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="637.8" y1="581.8" x2="637.8" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="645.6" y1="581.8" x2="645.6" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="653.6" y1="581.8" x2="653.6" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="661.3" y1="581.8" x2="661.3" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="669.3" y1="581.8" x2="669.3" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="677.1" y1="581.8" x2="677.1" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="684.8" y1="581.8" x2="684.8" y2="593.8" stroke="#F1E8D8" stroke-width="1"/>',
    '<polygon points="34,725.5 112,725.5 112,753.9 34,753.9" fill="#DCCDB7"/>',
    '<line x1="41.3" y1="725.8" x2="41.3" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="48.3" y1="725.8" x2="48.3" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="55.5" y1="725.8" x2="55.5" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="62.5" y1="725.8" x2="62.5" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="69.8" y1="725.8" x2="69.8" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="77" y1="725.8" x2="77" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="84" y1="725.8" x2="84" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="91.3" y1="725.8" x2="91.3" y2="737.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="35.5" y1="107.8" x2="885.5" y2="112.9" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<line x1="128.2" y1="124.3" x2="119.3" y2="787.3" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<line x1="143.5" y1="225.8" x2="767" y2="229.5" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<line x1="299.9" y1="243.3" x2="295" y2="592.3" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<line x1="586.8" y1="243.3" x2="582.5" y2="592.3" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<line x1="312.5" y1="416.5" x2="569.6" y2="416.5" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<line x1="137" y1="607.2" x2="737" y2="607.2" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<path d="M 799.7 124.3 L 731.2 483.3 Q 727.2 504.3 727.2 523.3 L 727.2 593.3" fill="none" stroke="#F1E8D8" stroke-width="1.5" stroke-dasharray="9 8"/>',
    '<polygon points="608.1,326 680.1,326 680.1,358.5 651.1,358.5 651.1,370 608.1,370" fill="#796A5B" stroke="#F1E8D8" stroke-width="1.5" stroke-linejoin="round"/>',
    '<line x1="651.1" y1="326" x2="651.1" y2="358.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<line x1="665.6" y1="326" x2="665.6" y2="358.5" stroke="#F1E8D8" stroke-width="1"/>',
    '<circle cx="39.1" cy="32.3" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="38.2" cy="31.3" r="4.3" fill="#73806B"/>',
    '<circle cx="36.9" cy="29.9" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="39" cy="45.3" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="38" cy="44.2" r="4.8" fill="#5C5C3B"/>',
    '<circle cx="36.6" cy="42.6" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="38.9" cy="57.5" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="37.9" cy="56.3" r="4.9" fill="#839072"/>',
    '<circle cx="36.4" cy="54.7" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="38.6" cy="72.6" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="37.7" cy="71.4" r="4.8" fill="#73806B"/>',
    '<circle cx="36.2" cy="69.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="38.4" cy="87.6" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="37.5" cy="86.4" r="4.8" fill="#66704F"/>',
    '<circle cx="36" cy="84.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="37.7" cy="134.3" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="36.8" cy="133.3" r="4.3" fill="#839072"/>',
    '<circle cx="35.5" cy="131.9" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="37.6" cy="146.4" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="36.7" cy="145.3" r="4.5" fill="#73806B"/>',
    '<circle cx="35.3" cy="143.9" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="37.3" cy="161.6" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="36.5" cy="160.6" r="4.3" fill="#5C5C3B"/>',
    '<circle cx="35.2" cy="159.2" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="37.1" cy="175.8" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="36.3" cy="174.8" r="4.3" fill="#5C5C3B"/>',
    '<circle cx="35" cy="173.4" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="37" cy="190.4" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="36.1" cy="189.3" r="4.6" fill="#839072"/>',
    '<circle cx="34.7" cy="187.8" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="36.8" cy="203.1" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="35.9" cy="202.1" r="4.5" fill="#73806B"/>',
    '<circle cx="34.5" cy="200.6" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="36.7" cy="218.7" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="35.7" cy="217.5" r="4.9" fill="#839072"/>',
    '<circle cx="34.2" cy="216" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="36.4" cy="231" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="35.5" cy="230" r="4.3" fill="#73806B"/>',
    '<circle cx="34.2" cy="228.6" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="36.3" cy="246" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="35.3" cy="244.8" r="5" fill="#66704F"/>',
    '<circle cx="33.8" cy="243.2" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="36.1" cy="260.1" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="35.1" cy="259" r="4.8" fill="#73806B"/>',
    '<circle cx="33.7" cy="257.5" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="35.8" cy="273.1" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.9" cy="272" r="4.5" fill="#5C5C3B"/>',
    '<circle cx="33.6" cy="270.6" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="35.6" cy="287.8" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.7" cy="286.8" r="4.4" fill="#73806B"/>',
    '<circle cx="33.4" cy="285.4" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="35.4" cy="301.5" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.6" cy="300.5" r="4.3" fill="#66704F"/>',
    '<circle cx="33.3" cy="299.1" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="35.4" cy="314.1" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.4" cy="312.9" r="4.9" fill="#5C5C3B"/>',
    '<circle cx="32.9" cy="311.3" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="35.1" cy="326.4" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.2" cy="325.4" r="4.3" fill="#73806B"/>',
    '<circle cx="32.9" cy="324" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="34.9" cy="338.5" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.1" cy="337.4" r="4.4" fill="#66704F"/>',
    '<circle cx="32.7" cy="336" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="34.7" cy="353.2" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="33.9" cy="352.2" r="4.3" fill="#66704F"/>',
    '<circle cx="32.6" cy="350.8" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="34.5" cy="366.3" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="33.7" cy="365.2" r="4.3" fill="#66704F"/>',
    '<circle cx="32.4" cy="363.9" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="34.4" cy="377.8" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="33.5" cy="376.7" r="4.6" fill="#66704F"/>',
    '<circle cx="32.2" cy="375.3" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="34.2" cy="390.5" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="33.4" cy="389.4" r="4.4" fill="#73806B"/>',
    '<circle cx="32" cy="388" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="34.2" cy="402.3" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="33.2" cy="401.2" r="4.9" fill="#839072"/>',
    '<circle cx="31.7" cy="399.6" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="33.9" cy="417.6" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="33" cy="416.5" r="4.6" fill="#66704F"/>',
    '<circle cx="31.6" cy="415" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="33.7" cy="432" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="32.8" cy="430.9" r="4.5" fill="#73806B"/>',
    '<circle cx="31.4" cy="429.5" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="33.6" cy="443.8" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="32.6" cy="442.7" r="4.6" fill="#839072"/>',
    '<circle cx="31.2" cy="441.2" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="33.4" cy="459.4" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="32.4" cy="458.2" r="4.8" fill="#839072"/>',
    '<circle cx="31" cy="456.6" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="33.1" cy="474.3" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="32.2" cy="473.2" r="4.6" fill="#839072"/>',
    '<circle cx="30.8" cy="471.8" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="33" cy="488.6" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="32" cy="487.4" r="4.8" fill="#5C5C3B"/>',
    '<circle cx="30.6" cy="485.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="32.8" cy="500.4" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="31.9" cy="499.2" r="4.9" fill="#839072"/>',
    '<circle cx="30.4" cy="497.6" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="32.7" cy="512.3" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="31.7" cy="511.2" r="4.9" fill="#5C5C3B"/>',
    '<circle cx="30.2" cy="509.6" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="32.4" cy="527.3" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="31.5" cy="526.2" r="4.6" fill="#73806B"/>',
    '<circle cx="30.1" cy="524.8" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="32.3" cy="542.6" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="31.3" cy="541.4" r="4.9" fill="#5C5C3B"/>',
    '<circle cx="29.8" cy="539.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="32" cy="556.5" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="31.1" cy="555.5" r="4.4" fill="#73806B"/>',
    '<circle cx="29.8" cy="554.1" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="31.8" cy="568.6" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="30.9" cy="567.5" r="4.4" fill="#66704F"/>',
    '<circle cx="29.6" cy="566.1" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="31.7" cy="583.9" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="30.7" cy="582.8" r="4.9" fill="#839072"/>',
    '<circle cx="29.3" cy="581.2" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="31.4" cy="595.4" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="30.6" cy="594.4" r="4.3" fill="#66704F"/>',
    '<circle cx="29.3" cy="593" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="31.3" cy="608.9" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="30.4" cy="607.8" r="4.8" fill="#5C5C3B"/>',
    '<circle cx="29" cy="606.3" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="31.2" cy="620.7" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="30.2" cy="619.5" r="4.9" fill="#66704F"/>',
    '<circle cx="28.8" cy="617.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="31" cy="634.1" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="30" cy="632.9" r="4.9" fill="#66704F"/>',
    '<circle cx="28.6" cy="631.4" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="30.7" cy="647.2" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="29.9" cy="646.2" r="4.3" fill="#839072"/>',
    '<circle cx="28.6" cy="644.8" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="30.7" cy="660.4" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="29.7" cy="659.2" r="4.9" fill="#839072"/>',
    '<circle cx="28.2" cy="657.7" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="30.4" cy="673.1" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="29.5" cy="672.1" r="4.5" fill="#73806B"/>',
    '<circle cx="28.2" cy="670.6" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="30.2" cy="687.8" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="29.3" cy="686.8" r="4.4" fill="#5C5C3B"/>',
    '<circle cx="28" cy="685.4" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="30" cy="700.2" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="29.2" cy="699.1" r="4.4" fill="#66704F"/>',
    '<circle cx="27.8" cy="697.7" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="29.9" cy="715" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="29" cy="713.9" r="4.8" fill="#839072"/>',
    '<circle cx="27.5" cy="712.4" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="156.5" cy="201.7" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="155.5" cy="200.5" r="4.8" fill="#839072"/>',
    '<circle cx="154.1" cy="199" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="171" cy="201.8" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="170" cy="200.6" r="4.9" fill="#73806B"/>',
    '<circle cx="168.5" cy="199" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="186" cy="201.9" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="185" cy="200.7" r="4.8" fill="#5C5C3B"/>',
    '<circle cx="183.5" cy="199.1" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="203.5" cy="201.9" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="202.6" cy="200.8" r="4.6" fill="#73806B"/>',
    '<circle cx="201.2" cy="199.3" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="220.5" cy="202" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="219.6" cy="200.9" r="4.4" fill="#66704F"/>',
    '<circle cx="218.2" cy="199.5" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="233.9" cy="202.1" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="233" cy="201" r="4.5" fill="#839072"/>',
    '<circle cx="231.6" cy="199.5" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="249.5" cy="202.1" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="248.7" cy="201.1" r="4.3" fill="#5C5C3B"/>',
    '<circle cx="247.4" cy="199.7" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="265.9" cy="202.2" r="4.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="265.1" cy="201.2" r="4.3" fill="#839072"/>',
    '<circle cx="263.8" cy="199.8" r="1.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="281.5" cy="202.4" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="280.6" cy="201.3" r="4.9" fill="#839072"/>',
    '<circle cx="279.1" cy="199.7" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="295" cy="202.4" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="294.1" cy="201.3" r="4.5" fill="#839072"/>',
    '<circle cx="292.8" cy="199.9" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="312" cy="202.6" r="4.7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="311" cy="201.4" r="4.7" fill="#839072"/>',
    '<circle cx="309.6" cy="199.9" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="328.2" cy="202.7" r="4.7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="327.2" cy="201.5" r="4.7" fill="#66704F"/>',
    '<circle cx="325.8" cy="200" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="343.1" cy="202.8" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="342.1" cy="201.6" r="4.8" fill="#73806B"/>',
    '<circle cx="340.7" cy="200.1" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="356.7" cy="202.9" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="355.7" cy="201.7" r="4.9" fill="#73806B"/>',
    '<circle cx="354.2" cy="200.1" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="373.3" cy="202.9" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="372.4" cy="201.8" r="4.5" fill="#839072"/>',
    '<circle cx="371" cy="200.4" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="389.3" cy="203" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="388.4" cy="201.9" r="4.6" fill="#66704F"/>',
    '<circle cx="387.1" cy="200.4" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="404.2" cy="203.1" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="403.3" cy="202" r="4.8" fill="#5C5C3B"/>',
    '<circle cx="401.8" cy="200.4" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="417.5" cy="203.1" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="416.6" cy="202.1" r="4.5" fill="#66704F"/>',
    '<circle cx="415.2" cy="200.6" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="431.1" cy="203.2" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="430.2" cy="202.1" r="4.5" fill="#839072"/>',
    '<circle cx="428.8" cy="200.7" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="444.8" cy="203.3" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="444" cy="202.2" r="4.4" fill="#73806B"/>',
    '<circle cx="442.6" cy="200.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="459.1" cy="203.5" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="458.1" cy="202.3" r="4.8" fill="#839072"/>',
    '<circle cx="456.7" cy="200.8" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="476.3" cy="203.6" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="475.3" cy="202.4" r="5" fill="#66704F"/>',
    '<circle cx="473.8" cy="200.8" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="491.1" cy="203.7" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="490.2" cy="202.5" r="4.9" fill="#66704F"/>',
    '<circle cx="488.7" cy="200.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="507" cy="203.6" r="4.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="506.1" cy="202.6" r="4.4" fill="#73806B"/>',
    '<circle cx="504.8" cy="201.2" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="520.6" cy="203.8" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="519.7" cy="202.7" r="4.5" fill="#839072"/>',
    '<circle cx="518.4" cy="201.2" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="538.4" cy="203.9" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="537.4" cy="202.8" r="4.9" fill="#5C5C3B"/>',
    '<circle cx="536" cy="201.2" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="554.1" cy="203.9" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="553.2" cy="202.9" r="4.5" fill="#66704F"/>',
    '<circle cx="551.8" cy="201.4" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="571.8" cy="204.1" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="570.8" cy="203" r="4.8" fill="#73806B"/>',
    '<circle cx="569.4" cy="201.4" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="587.1" cy="204.2" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="586.1" cy="203.1" r="4.9" fill="#73806B"/>',
    '<circle cx="584.6" cy="201.5" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="603.2" cy="204.3" r="4.7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="602.3" cy="203.2" r="4.7" fill="#839072"/>',
    '<circle cx="600.9" cy="201.7" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="616.8" cy="204.3" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="615.9" cy="203.2" r="4.6" fill="#839072"/>',
    '<circle cx="614.5" cy="201.8" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="633.6" cy="204.5" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="632.7" cy="203.3" r="4.8" fill="#73806B"/>',
    '<circle cx="631.2" cy="201.8" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="650.9" cy="204.5" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="650" cy="203.4" r="4.5" fill="#839072"/>',
    '<circle cx="648.6" cy="202" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="664.2" cy="204.7" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="663.2" cy="203.5" r="5" fill="#839072"/>',
    '<circle cx="661.7" cy="201.9" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="681.9" cy="204.8" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="681" cy="203.6" r="4.8" fill="#5C5C3B"/>',
    '<circle cx="679.5" cy="202.1" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="695.2" cy="204.8" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="694.2" cy="203.7" r="4.8" fill="#839072"/>',
    '<circle cx="692.8" cy="202.2" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="708.7" cy="205" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="707.7" cy="203.8" r="5" fill="#839072"/>',
    '<circle cx="706.2" cy="202.2" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="726.2" cy="205.1" r="4.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="725.2" cy="203.9" r="4.9" fill="#839072"/>',
    '<circle cx="723.7" cy="202.3" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="741.5" cy="205.1" r="4.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="740.5" cy="204" r="4.8" fill="#839072"/>',
    '<circle cx="739.1" cy="202.4" r="2.2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="757.2" cy="205.2" r="4.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="756.3" cy="204.1" r="4.6" fill="#839072"/>',
    '<circle cx="754.9" cy="202.6" r="2.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="328.6" cy="323.1" r="5.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="327.5" cy="321.7" r="5.6" fill="#66704F"/>',
    '<circle cx="325.8" cy="319.9" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="343.1" cy="323.1" r="5.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="342" cy="321.8" r="5.6" fill="#5C5C3B"/>',
    '<circle cx="340.3" cy="320" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="357.7" cy="323.2" r="5.7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="356.6" cy="321.8" r="5.7" fill="#5C5C3B"/>',
    '<circle cx="354.9" cy="320" r="2.6" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="372.4" cy="323.4" r="6.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="371.1" cy="321.9" r="6.6" fill="#839072"/>',
    '<circle cx="369.1" cy="319.7" r="3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="385.2" cy="323.3" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="384" cy="321.9" r="6" fill="#66704F"/>',
    '<circle cx="382.2" cy="320" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="399" cy="323.5" r="6.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="397.7" cy="321.9" r="6.5" fill="#66704F"/>',
    '<circle cx="395.8" cy="319.9" r="2.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="414.6" cy="323.5" r="6.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="413.3" cy="322" r="6.4" fill="#66704F"/>',
    '<circle cx="411.4" cy="319.9" r="2.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="429.8" cy="323.5" r="6.1" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="428.6" cy="322" r="6.1" fill="#73806B"/>',
    '<circle cx="426.8" cy="320.1" r="2.8" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="446.1" cy="323.7" r="7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="444.7" cy="322.1" r="7" fill="#839072"/>',
    '<circle cx="442.6" cy="319.8" r="3.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="462.7" cy="323.6" r="6.2" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="461.4" cy="322.1" r="6.2" fill="#839072"/>',
    '<circle cx="459.6" cy="320.1" r="2.8" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="476" cy="323.5" r="5.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="474.9" cy="322.2" r="5.6" fill="#5C5C3B"/>',
    '<circle cx="473.3" cy="320.4" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="489.3" cy="323.6" r="5.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="488.1" cy="322.2" r="5.8" fill="#73806B"/>',
    '<circle cx="486.4" cy="320.3" r="2.6" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="505.2" cy="323.6" r="5.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="504.1" cy="322.2" r="5.6" fill="#5C5C3B"/>',
    '<circle cx="502.5" cy="320.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="519.7" cy="323.7" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="518.5" cy="322.3" r="6" fill="#5C5C3B"/>',
    '<circle cx="516.7" cy="320.4" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="533.8" cy="323.7" r="5.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="532.6" cy="322.3" r="5.8" fill="#73806B"/>',
    '<circle cx="530.9" cy="320.5" r="2.6" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="551.1" cy="323.9" r="6.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="549.8" cy="322.4" r="6.3" fill="#5C5C3B"/>',
    '<circle cx="548" cy="320.4" r="2.8" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="325.7" cy="512.9" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="324.5" cy="511.5" r="6" fill="#66704F"/>',
    '<circle cx="322.7" cy="509.6" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="338.7" cy="512.9" r="5.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="337.6" cy="511.5" r="5.8" fill="#73806B"/>',
    '<circle cx="335.8" cy="509.6" r="2.6" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="353.6" cy="513" r="6.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="352.4" cy="511.5" r="6.4" fill="#5C5C3B"/>',
    '<circle cx="350.4" cy="509.5" r="2.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="366.4" cy="513" r="6.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="365.1" cy="511.5" r="6.4" fill="#5C5C3B"/>',
    '<circle cx="363.2" cy="509.5" r="2.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="383.1" cy="512.9" r="5.8" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="381.9" cy="511.5" r="5.8" fill="#839072"/>',
    '<circle cx="380.2" cy="509.7" r="2.6" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="396.9" cy="513.2" r="6.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="395.5" cy="511.5" r="6.9" fill="#5C5C3B"/>',
    '<circle cx="393.5" cy="509.3" r="3.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="411.6" cy="513" r="6.2" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="410.4" cy="511.5" r="6.2" fill="#5C5C3B"/>',
    '<circle cx="408.5" cy="509.5" r="2.8" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="426" cy="512.9" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="424.8" cy="511.5" r="6" fill="#73806B"/>',
    '<circle cx="423" cy="509.6" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="439" cy="513.1" r="6.7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="437.7" cy="511.5" r="6.7" fill="#839072"/>',
    '<circle cx="435.6" cy="509.3" r="3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="455.6" cy="513.1" r="6.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="454.2" cy="511.5" r="6.6" fill="#839072"/>',
    '<circle cx="452.2" cy="509.4" r="3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="471.5" cy="513.2" r="6.9" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="470.1" cy="511.5" r="6.9" fill="#839072"/>',
    '<circle cx="468" cy="509.3" r="3.1" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="487.9" cy="512.9" r="5.7" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="486.7" cy="511.5" r="5.7" fill="#66704F"/>',
    '<circle cx="485" cy="509.7" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="504.5" cy="513" r="6.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="503.2" cy="511.5" r="6.3" fill="#66704F"/>',
    '<circle cx="501.3" cy="509.5" r="2.9" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="519.6" cy="513.1" r="6.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="518.2" cy="511.5" r="6.6" fill="#839072"/>',
    '<circle cx="516.2" cy="509.4" r="3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="535.5" cy="513" r="6.3" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="534.3" cy="511.5" r="6.3" fill="#73806B"/>',
    '<circle cx="532.4" cy="509.5" r="2.8" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="552.6" cy="513.1" r="6.6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="551.2" cy="511.5" r="6.6" fill="#73806B"/>',
    '<circle cx="549.2" cy="509.4" r="3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="35.5" cy="771.5" r="5.2" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="34.5" cy="770.3" r="5.2" fill="#73806B"/>',
    '<circle cx="32.9" cy="768.6" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="49.3" cy="771.5" r="5.1" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="48.2" cy="770.3" r="5.1" fill="#73806B"/>',
    '<circle cx="46.7" cy="768.6" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="64" cy="771.5" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="63" cy="770.3" r="5" fill="#5C5C3B"/>',
    '<circle cx="61.5" cy="768.6" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="78.8" cy="771.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="77.7" cy="770.3" r="5.5" fill="#73806B"/>',
    '<circle cx="76" cy="768.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="90.9" cy="771.6" r="5.4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="89.8" cy="770.3" r="5.4" fill="#73806B"/>',
    '<circle cx="88.2" cy="768.5" r="2.4" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="703.2" cy="335.7" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="702" cy="334.3" r="6" fill="#5C5C3B"/>',
    '<circle cx="700.2" cy="332.3" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="720.6" cy="348.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="719.5" cy="347.3" r="5.5" fill="#73806B"/>',
    '<circle cx="717.9" cy="345.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="701.4" cy="364.3" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="700.5" cy="363.3" r="4.5" fill="#839072"/>',
    '<circle cx="699.2" cy="361.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="713.4" cy="424.3" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="712.5" cy="423.3" r="4.5" fill="#5C5C3B"/>',
    '<circle cx="711.2" cy="421.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="705.4" cy="465.3" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="704.5" cy="464.3" r="4.5" fill="#73806B"/>',
    '<circle cx="703.2" cy="462.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="701.8" cy="493.2" r="4" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="701" cy="492.3" r="4" fill="#73806B"/>',
    '<circle cx="699.8" cy="491" r="1.8" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="618.1" cy="564.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="617" cy="563.3" r="5.5" fill="#73806B"/>',
    '<circle cx="615.4" cy="561.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="635.5" cy="568.5" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="634.5" cy="567.3" r="5" fill="#5C5C3B"/>',
    '<circle cx="633" cy="565.7" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="668.6" cy="566.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="667.5" cy="565.3" r="5.5" fill="#73806B"/>',
    '<circle cx="665.9" cy="563.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="685.5" cy="563.5" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="684.5" cy="562.3" r="5" fill="#66704F"/>',
    '<circle cx="683" cy="560.7" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="699.4" cy="565.3" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="698.5" cy="564.3" r="4.5" fill="#5C5C3B"/>',
    '<circle cx="697.2" cy="562.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="765.7" cy="509.7" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="764.5" cy="508.3" r="6" fill="#5C5C3B"/>',
    '<circle cx="762.7" cy="506.3" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="783.1" cy="514.1" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="782" cy="512.8" r="5.5" fill="#839072"/>',
    '<circle cx="780.4" cy="511" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="800.5" cy="517" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="799.5" cy="515.8" r="5" fill="#5C5C3B"/>',
    '<circle cx="798" cy="514.2" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="758.1" cy="529.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="757" cy="528.3" r="5.5" fill="#73806B"/>',
    '<circle cx="755.4" cy="526.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="775.5" cy="531.5" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="774.5" cy="530.3" r="5" fill="#5C5C3B"/>',
    '<circle cx="773" cy="528.7" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="767.9" cy="545.3" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="767" cy="544.3" r="4.5" fill="#5C5C3B"/>',
    '<circle cx="765.7" cy="542.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="755.5" cy="553" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="754.5" cy="551.8" r="5" fill="#839072"/>',
    '<circle cx="753" cy="550.2" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="220.7" cy="645.7" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="219.5" cy="644.3" r="6" fill="#73806B"/>',
    '<circle cx="217.7" cy="642.3" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="234.7" cy="660.2" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="233.5" cy="658.8" r="6" fill="#73806B"/>',
    '<circle cx="231.7" cy="656.8" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="221.7" cy="675.7" r="6" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="220.5" cy="674.3" r="6" fill="#73806B"/>',
    '<circle cx="218.7" cy="672.3" r="2.7" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="235.1" cy="687.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="234" cy="686.3" r="5.5" fill="#5C5C3B"/>',
    '<circle cx="232.4" cy="684.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="223.1" cy="705.1" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="222" cy="703.8" r="5.5" fill="#73806B"/>',
    '<circle cx="220.4" cy="702" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="225.5" cy="721" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="224.5" cy="719.8" r="5" fill="#839072"/>',
    '<circle cx="223" cy="718.2" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="221.6" cy="736.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="220.5" cy="735.3" r="5.5" fill="#66704F"/>',
    '<circle cx="218.9" cy="733.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="160.6" cy="755.1" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="159.5" cy="753.8" r="5.5" fill="#73806B"/>',
    '<circle cx="157.9" cy="752" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="183" cy="759" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="182" cy="757.8" r="5" fill="#5C5C3B"/>',
    '<circle cx="180.5" cy="756.2" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="206.6" cy="756.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="205.5" cy="755.3" r="5.5" fill="#73806B"/>',
    '<circle cx="203.9" cy="753.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="227" cy="755" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="226" cy="753.8" r="5" fill="#66704F"/>',
    '<circle cx="224.5" cy="752.2" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="219.6" cy="773.6" r="5.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="218.5" cy="772.3" r="5.5" fill="#5C5C3B"/>',
    '<circle cx="216.9" cy="770.5" r="2.5" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="196.5" cy="776.5" r="5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="195.5" cy="775.3" r="5" fill="#5C5C3B"/>',
    '<circle cx="194" cy="773.7" r="2.3" fill="#F8F0E4" fill-opacity=".16"/>',
    '<circle cx="233.9" cy="775.3" r="4.5" fill="#302824" fill-opacity=".12"/>',
    '<circle cx="233" cy="774.3" r="4.5" fill="#839072"/>',
    '<circle cx="231.7" cy="772.8" r="2" fill="#F8F0E4" fill-opacity=".16"/>'
  ].join("");
  // Labels and north arrow, drawn above the lots
  var MAP_LABELS = [
    '<text class="map-label" x="654.5" y="383.8" font-size="8" text-anchor="middle">AMENITY CENTER</text>',
    '<text class="map-label" x="658" y="474.3" font-size="9" text-anchor="middle">POND</text>',
    '<text class="map-label" x="119.3" y="803" font-size="10" text-anchor="middle">ENTRY</text>',
    '<g transform="translate(884 770)"><circle r="15" fill="#FFFDF9" stroke="#D5C4AF"/><path d="M0 -10 L5 4 L0 1 L-5 4 Z" fill="#302824"/><text class="map-label" x="-21" y="4" font-size="10" text-anchor="end">N</text></g>'
  ].join("");
  // [lot number, lot outline points, lot number x, lot number y]
  var LOT_SHAPES = [
    [1, "43.7,22.1 93.3,22.4 93.3,88.6 42.8,88.3", 68.2, 59.5],
    [2, "93.3,22.4 143.3,22.7 143.3,88.9 93.3,88.6", 118.3, 59.7],
    [3, "143.3,22.7 193.3,23 193.3,89.2 143.3,88.9", 168.3, 59.9],
    [4, "193.3,23 243.3,23.2 243.3,89.5 193.3,89.2", 218.3, 60.2],
    [5, "243.3,23.2 293.3,23.5 293.3,89.8 243.3,89.5", 268.3, 60.5],
    [6, "293.3,23.5 343.3,23.8 343.3,90.1 293.3,89.8", 318.3, 60.8],
    [7, "343.3,23.8 393.3,24.1 393.3,90.3 343.3,90.1", 368.3, 61.1],
    [8, "393.3,24.1 443.3,24.4 443.3,90.6 393.3,90.3", 418.2, 61.4],
    [9, "443.3,24.4 493.3,24.7 493.3,90.9 443.3,90.6", 468.3, 61.6],
    [10, "493.3,24.7 543.3,25 543.3,91.2 493.3,90.9", 518.3, 61.9],
    [11, "543.3,25 593.3,25.2 593.3,91.5 543.3,91.2", 568.2, 62.2],
    [12, "593.3,25.2 643.3,25.5 643.3,91.8 593.3,91.5", 618.3, 62.5],
    [13, "643.3,25.5 693.3,25.8 693.3,92.1 643.3,91.8", 668.3, 62.8],
    [14, "693.3,25.8 743.3,26.1 743.3,92.3 693.3,92.1", 718.3, 63.1],
    [15, "743.3,26.1 793.3,26.4 793.3,92.6 743.3,92.3", 768.3, 63.4],
    [16, "793.3,26.4 843.3,26.7 843.3,92.9 793.3,92.6", 818.2, 63.6],
    [17, "843.3,26.7 907,27 894.1,93.2 843.3,92.9", 872, 62.7],
    [18, "147.3,128.4 184.3,128.6 184.3,195.3 147.3,195.1", 165.8, 165.8],
    [19, "184.3,128.6 220.8,128.8 220.8,195.5 184.3,195.3", 202.5, 166],
    [20, "220.8,128.8 257.3,129 257.3,195.7 220.8,195.5", 239, 166.2],
    [21, "257.3,129 293.8,129.1 293.8,195.9 257.3,195.7", 275.5, 166.4],
    [22, "293.8,129.1 329.8,129.3 329.8,196.1 293.8,195.9", 311.8, 166.6],
    [23, "329.8,129.3 366.3,129.5 366.3,196.3 329.8,196.1", 348, 166.8],
    [24, "366.3,129.5 402.8,129.7 402.8,196.5 366.3,196.3", 384.5, 167],
    [25, "402.8,129.7 439.3,129.9 439.3,196.7 402.8,196.5", 421, 167.2],
    [26, "439.3,129.9 475.3,130.1 475.3,196.9 439.3,196.7", 457.2, 167.4],
    [27, "475.3,130.1 511.8,130.3 511.8,197.1 475.3,196.9", 493.5, 167.6],
    [28, "511.8,130.3 548.3,130.5 548.3,197.3 511.8,197.1", 530, 167.8],
    [29, "548.3,130.5 584.8,130.7 584.8,197.5 548.3,197.3", 566.5, 168],
    [30, "584.8,130.7 620.8,130.9 620.8,197.7 584.8,197.5", 602.8, 168.2],
    [31, "620.8,130.9 657.3,131.1 657.3,197.9 620.8,197.7", 639, 168.4],
    [32, "657.3,131.1 693.8,131.3 693.8,198.1 657.3,197.9", 675.5, 168.6],
    [33, "693.8,131.3 730.3,131.5 730.3,198.3 693.8,198.1", 712, 168.8],
    [34, "730.3,131.5 779.1,131.7 765.7,198.5 730.3,198.3", 751.5, 167.2],
    [35, "819.1,132.5 886.5,132.5 878,176.2 813.2,163.2", 851.1, 155.3],
    [36, "813.2,163.2 878,176.2 871,211.8 806.3,198.9", 842.1, 191.5],
    [37, "806.3,198.9 871,211.8 864.1,247.4 799.4,234.5", 835.2, 227.1],
    [38, "799.4,234.5 864.1,247.4 857.1,283 792.5,270.1", 828.3, 262.7],
    [39, "792.5,270.1 857.1,283 850.2,318.6 785.5,305.7", 821.3, 298.4],
    [40, "785.5,305.7 850.2,318.6 843.2,354.5 778.6,341.6", 814.4, 334.1],
    [41, "778.6,341.6 843.2,354.5 836.2,390.1 771.7,377.2", 807.4, 369.8],
    [42, "771.7,377.2 836.2,390.1 829.3,425.7 764.8,412.8", 800.5, 405.4],
    [43, "764.8,412.8 829.3,425.7 822.3,461.6 757.8,448.7", 793.5, 441.2],
    [44, "757.8,448.7 822.3,461.6 814.1,503.7 749.6,490.8", 786, 480.2],
    [45, "605.8,247.7 640.8,248.1 640.8,315 605.8,315", 623.3, 285.4],
    [46, "640.8,248.1 675.8,248.5 675.8,315 640.8,315", 658.3, 285.6],
    [47, "675.8,248.5 710.8,248.8 710.8,315 675.8,315", 693.3, 285.8],
    [48, "710.8,248.8 756.5,249.3 743.8,315 710.8,315", 730.6, 284.3],
    [49, "319.1,246.4 356,246.6 355.2,312.6 318.3,312.4", 337.2, 283.5],
    [50, "356,246.6 391,246.8 390.2,312.8 355.2,312.6", 373.1, 283.7],
    [51, "391,246.8 425.9,247 425.1,313 390.2,312.8", 408, 283.9],
    [52, "425.9,247 460.9,247.2 460.1,313.2 425.1,313", 443, 284.1],
    [53, "460.9,247.2 495.8,247.4 495,313.4 460.1,313.2", 478, 284.3],
    [54, "495.8,247.4 530.3,247.6 529.5,313.6 495,313.4", 512.7, 284.5],
    [55, "530.3,247.6 567.3,247.8 566.5,313.8 529.5,313.6", 548.4, 284.7],
    [56, "318.1,331 355,331 354.2,396.7 317.4,396.7", 336.2, 367.8],
    [57, "355,331 390,331 389.2,396.7 354.2,396.7", 372.1, 367.8],
    [58, "390,331 424.9,331 424.1,396.7 389.2,396.7", 407.1, 367.8],
    [59, "424.9,331 459.9,331 459.1,396.7 424.1,396.7", 442, 367.8],
    [60, "459.9,331 494.8,331 494.1,396.7 459.1,396.7", 477, 367.8],
    [61, "494.8,331 529.3,331 528.5,396.7 494.1,396.7", 511.7, 367.8],
    [62, "529.3,331 566.3,331 565.6,396.7 528.5,396.7", 547.4, 367.8],
    [63, "316.6,436 353.5,436 352.6,502 315.8,502", 334.6, 473],
    [64, "353.5,436 388.4,436 387.6,502 352.6,502", 370.5, 473],
    [65, "388.4,436 423.4,436 422.6,502 387.6,502", 405.5, 473],
    [66, "423.4,436 458.3,436 457.5,502 422.6,502", 440.4, 473],
    [67, "458.3,436 493.3,436 492.5,502 457.5,502", 475.4, 473],
    [68, "493.3,436 527.8,436 526.9,502 492.5,502", 510.1, 473],
    [69, "527.8,436 564.8,436 564,502 526.9,502", 545.9, 473],
    [70, "315.5,521 352.4,521 351.6,587.7 314.7,587.7", 333.5, 558.3],
    [71, "352.4,521 387.4,521 386.5,587.7 351.6,587.7", 369.5, 558.3],
    [72, "387.4,521 422.3,521 421.5,587.7 386.5,587.7", 404.4, 558.3],
    [73, "422.3,521 457.3,521 456.4,587.7 421.5,587.7", 439.4, 558.3],
    [74, "457.3,521 492.2,521 491.4,587.7 456.4,587.7", 474.3, 558.3],
    [75, "492.2,521 526.7,521 525.9,587.7 491.4,587.7", 509.1, 558.3],
    [76, "526.7,521 563.7,521 562.9,587.7 525.9,587.7", 544.8, 558.3],
    [77, "146,255.8 213,255.8 212.5,295 145.5,295", 179.3, 279.4],
    [78, "213,255.8 279.7,255.8 279.2,295 212.5,295", 246.1, 279.4],
    [79, "145.5,295 212.5,295 212.1,331 145.1,331", 178.8, 317],
    [80, "212.5,295 279.2,295 278.7,331 212.1,331", 245.6, 317],
    [81, "145.1,331 212.1,331 211.6,367.5 144.6,367.5", 178.3, 353.3],
    [82, "212.1,331 278.7,331 278.2,367.5 211.6,367.5", 245.1, 353.2],
    [83, "144.6,367.5 211.6,367.5 211.1,404 144.1,404", 177.8, 389.7],
    [84, "211.6,367.5 278.2,367.5 277.8,404 211.1,404", 244.7, 389.8],
    [85, "144.1,404 211.1,404 210.6,440.5 143.6,440.5", 177.4, 426.2],
    [86, "211.1,404 277.8,404 277.3,440.5 210.6,440.5", 244.2, 426.3],
    [87, "143.6,440.5 210.6,440.5 210.2,476.5 143.2,476.5", 176.9, 462.5],
    [88, "210.6,440.5 277.3,440.5 276.8,476.5 210.2,476.5", 243.7, 462.5],
    [89, "143.2,476.5 210.2,476.5 209.7,513 142.7,513", 176.4, 498.7],
    [90, "210.2,476.5 276.8,476.5 276.3,513 209.7,513", 243.2, 498.8],
    [91, "142.7,513 209.7,513 209.2,549.5 142.2,549.5", 175.9, 535.3],
    [92, "209.7,513 276.3,513 275.8,549.5 209.2,549.5", 242.8, 535.3],
    [93, "142.2,549.5 209.2,549.5 208.7,587.7 141.7,587.7", 175.4, 572.6],
    [94, "209.2,549.5 275.8,549.5 275.3,587.7 208.7,587.7", 242.3, 572.6],
    [95, "42.2,127.5 108.2,127.5 107.6,176 41.6,176", 74.9, 155.7],
    [96, "41.6,176 107.6,176 106.9,226 40.9,226", 74.2, 205],
    [97, "40.9,226 106.9,226 106.2,275.5 40.2,275.5", 73.6, 254.8],
    [98, "40.2,275.5 106.2,275.5 105.5,325.5 39.5,325.5", 72.9, 304.5],
    [99, "39.5,325.5 105.5,325.5 104.9,375.5 38.9,375.5", 72.2, 354.5],
    [100, "38.9,375.5 104.9,375.5 104.2,425.5 38.2,425.5", 71.5, 404.5],
    [101, "38.2,425.5 104.2,425.5 103.5,475 37.5,475", 70.8, 454.2],
    [102, "37.5,475 103.5,475 102.8,525 36.8,525", 70.2, 504],
    [103, "36.8,525 102.8,525 102.1,575 36.1,575", 69.5, 554],
    [104, "36.1,575 102.1,575 101.5,624.5 35.5,624.5", 68.8, 603.8],
    [105, "35.5,624.5 101.5,624.5 100.8,674.5 34.8,674.5", 68.1, 653.5],
    [106, "34.8,674.5 100.8,674.5 100.2,720 34.2,720", 67.5, 701.2],
    [107, "141.4,626.7 207.3,626.7 207.3,662.5 140.9,662.5", 174.2, 648.6],
    [108, "140.9,662.5 207.3,662.5 207.3,706 140.3,706", 173.9, 688.3],
    [109, "140.3,706 207.3,706 207.3,742.5 139.8,742.5", 173.7, 728.3],
    [110, "244.3,626.7 294.3,626.7 294.3,692.7 244.3,692.7", 269.3, 663.7],
    [111, "294.3,626.7 343.8,626.7 343.8,692.7 294.3,692.7", 319, 663.7],
    [112, "343.8,626.7 393.3,626.7 393.3,692.7 343.8,692.7", 368.5, 663.7],
    [113, "393.3,626.7 442.8,626.7 442.8,692.7 393.3,692.7", 418, 663.7],
    [114, "442.8,626.7 492.3,626.7 492.3,692.7 442.8,692.7", 467.5, 663.6],
    [115, "492.3,626.7 542.3,626.7 542.3,692.7 492.3,692.7", 517.3, 663.7],
    [116, "542.3,626.7 591.8,626.7 591.8,692.7 542.3,692.7", 567, 663.7],
    [117, "591.8,626.7 641.3,626.7 641.3,692.7 591.8,692.7", 616.5, 663.7],
    [118, "641.3,626.7 690.8,626.7 690.8,692.7 641.3,692.7", 666, 663.7],
    [119, "690.8,626.7 740.3,626.7 740.3,692.7 690.8,692.7", 715.5, 663.7]
  ];

  /* ---------- Lots: home type for each lot ---------- */
  // In legend order. "beds" lists the bedroom counts of the floor plans that fit that home type.
  var HOME_TYPES = [
    { key: "bed3", label: "3-Bed 3-Bath", color: "var(--lot-bed3)", beds: [3], bedText: "3", darkText: true },
    { key: "bed4", label: "4-Bed 3-Bath", color: "var(--lot-bed4)", beds: [4], bedText: "4" },
    { key: "town", label: "Duplexes", color: "var(--lot-town)", beds: [] }
  ];
  // Which lots are which home type (lots numbered 1-119). Every lot not listed here is 3-Bed 3-Bath.
  // Plan 12's lots (18, 34, 35, 44, 48, 108) are 4-Bed 3-Bath.
  var TYPE_LOTS = {
    town: "1-17, 95-106, 110-119",
    bed4: "18-20, 22, 26, 29, 31-37, 43-45, 48, 50, 52-57, 63, 66, 67, 69-71, 75, 76, 78, 82, 84, 88-90, 108, 109"
  };
  function typeByKey(k) { for (var i = 0; i < HOME_TYPES.length; i++) if (HOME_TYPES[i].key === k) return HOME_TYPES[i]; return HOME_TYPES[0]; }
  var typeOfLot = {};
  Object.keys(TYPE_LOTS).forEach(function (k) {
    TYPE_LOTS[k].split(",").forEach(function (part) {
      var r = part.split("-").map(function (x) { return parseInt(x, 10); });
      for (var n = r[0]; n <= (r[1] || r[0]); n++) typeOfLot[n] = k;
    });
  });
  // Plan label shown on each lot of the site plan map (from the team's plan assignments):
  // 1-12 = plan numbers. Duplex lots show "D".
  var LOT_PLAN_LABELS = {};
  [[18, "12 9 4 6 3 7 1 11 2 8 5 10 7 3 9 2 12"],              // north block, west to east (lots 18-34)
   [35, "12 10 3 8 6 1 7 5 9 12"],                            // east strip, north to south (35-44)
   [45, "4 11 1 12"],                                         // pond block (45-48)
   [49, "11 3 8 2 10 4 9 4 10 5 6 5 11 1"],                   // middle-north block, top row then bottom row (49-62)
   [63, "10 5 7 9 2 6 3 2 10 1 7 8 4 9"],                     // middle-south block (63-76)
   [77, "8 4 5 6 11 2 7 9 1 7 8 3 4 10 6 1 5 11"],            // west block, row by row, left then right (77-94)
   [107, "8 12 2"]                                            // south column (107-109)
  ].forEach(function (b) { b[1].split(" ").forEach(function (v, i) { LOT_PLAN_LABELS[b[0] + i] = v; }); });
  var LOTS = LOT_SHAPES.map(function (s) {
    var t = typeByKey(typeOfLot[s[0]] || "bed3");
    var plan = LOT_PLAN_LABELS[s[0]] || (t.key === "town" ? "D" : String(s[0]));
    // A lot's floor plan is the one its label names (empty until that plan is on the Floor Plans page)
    var fits = PLANS.filter(function (p) { return p.code === plan; }).map(function (p) { return p.id; });
    return { n: s[0], pts: s[1], tx: s[2], ty: s[3], type: t.key, fits: fits, plan: plan };
  });
  var lotIndex = {};
  LOTS.forEach(function (l) { lotIndex[l.n] = l; });

  function lotByNumber(n) { return lotIndex[n] || null; }
  function lotsThatFit(id) { return LOTS.filter(function (l) { return l.fits.indexOf(id) > -1; }); }
  function lotsOfType(k) { return LOTS.filter(function (l) { return l.type === k; }); }

  function specsHTML(p) {
    return '<dl class="specs"><div><dt>Sq ft</dt><dd>' + num(p.sf) + "</dd></div><div><dt>Beds</dt><dd>" + (p.bdText || p.bd) +
      "</dd></div><div><dt>Baths</dt><dd>" + p.ba + "</dd></div><div><dt>Garage</dt><dd>" + p.gar + "</dd></div></dl>";
  }
  function statLine(p) {
    return '<p class="stat-line"><span>' + (p.bdText ? p.bdText + " Bed" : p.bd + " Beds") + "</span><span>" + p.ba + " Baths</span><span>" + num(p.sf) + " Sq Ft</span></p>";
  }
  // A plan's base price (price in PLANS); shown on plan cards and in the floor plan pop-up
  function planPriceLine(p) { return p.price ? '<p class="plan-from"><span>Starting at</span> ' + money(p.price) + "</p>" : ""; }
  function moveInLine(h) { return '<p class="move-in"><span>Est. move-in</span> ' + (isSet(h.ready) ? h.ready : "Coming soon") + "</p>"; }
  // Cards show a small copy of each exterior photo (images/previews/, same name, 900px wide .webp); the pop-up and
  // zoom view load the full-size original. When a photo is added or replaced, make its small copy too.
  function previewOf(src) { return src.replace("images/", "images/previews/").replace(/\.\w+$/, ".webp"); }
  // A plan with a side view (p.side) gets a second photo that slides in on hover (see .img-front/.img-alt in styles.css).
  function planPhoto(p, alt, eager) {
    var lazy = eager ? "" : ' loading="lazy"';
    var html = '<img' + (p.side ? ' class="img-front"' : "") + ' src="' + previewOf(p.img) + '" alt="' + (alt || p.n + " exterior rendering") + '"' + lazy + ">";
    if (p.side) {
      var second = '<img class="img-alt' + (p.third ? " img-mid" : "") + '" src="' + previewOf(p.side) + '" alt="" aria-hidden="true"' + lazy + ">";
      // A third photo (p.third) slides in after a longer hover. The second photo goes first in the
      // markup so it stays hidden behind the other two while they slide back.
      html = p.third ? second + html + '<img class="img-alt img-last" src="' + previewOf(p.third) + '" alt="" aria-hidden="true"' + lazy + ">" : html + second;
    }
    return html;
  }

  /* ---------- Placeholder illustrations: limestone, red brick, pecan and charcoal roofing ---------- */
  var SCENES = {
    day: {
      sky: ["#E2D3BA", "#EDE2CF", "#F6EEE2"], hill: "#BEBA99", far: "#A7A685", ground: "#949B81",
      walk: "#DCCDB2", drive: "#D4CAB8", wall: "#EEE1C7", course: "#D5C2A0", brick: "#9C5A41", brickLine: "#7F4636",
      trim: "#3D312B", roof: "#3A322D", seam: "#51463F", glass: "#CBD1C9", mullion: "#3D312B", sill: "#E6D9C2",
      door: "#9A633C", timber: "#9A633C", gable: "#5A4636", garageDoor: "#E4D8C4", shrub: "#66704F",
      oak: ["#5C5C3B", "#6A7250"], oakLight: "#9AA383", trunk: "#5A4636"
    },
    // Golden hour for the homepage hero: warm sky, lit limestone, lamps on inside
    golden: {
      sky: ["#B9A68A", "#E2C495", "#F3D9A8"], hill: "#8C8D6C", far: "#6E7354", ground: "#6B7655",
      walk: "#E1D0B0", drive: "#CEC2AC", wall: "#ECDAB4", course: "#D0BA8F", brick: "#9A5640", brickLine: "#7A4333",
      trim: "#3D312B", roof: "#3A322D", seam: "#4E443D", glass: "#F2C77A", mullion: "#5A3B22", sill: "#E3D1AE",
      door: "#9A633C", timber: "#9A633C", gable: "#5A4636", garageDoor: "#D8CBB4", shrub: "#525C3C",
      oak: ["#495031", "#58603D"], oakLight: "#A3AA82", trunk: "#46372B"
    }
  };

  function courses(x, y, w, h, step, color, width) {
    var d = "";
    for (var yy = y + step; yy < y + h - step * 0.4; yy += step) d += "M" + pt(x, yy) + " H " + rn(x + w) + " ";
    return d ? el("path", { d: d, stroke: color, "stroke-width": width, opacity: 0.55 }) : "";
  }

  function windowSVG(x, y, w, h, C, hl, glow) {
    var s = "";
    if (glow) s += el("rect", { x: x - w * 0.3, y: y - h * 0.22, width: w * 1.6, height: h * 1.44, fill: C.glass, opacity: 0.14 });
    s += el("rect", { x: x, y: y, width: w, height: h, fill: C.glass, stroke: C.trim, "stroke-width": hl * 1.6 });
    s += el("path", { d: "M" + pt(x + w / 2, y) + " V " + rn(y + h) + " M " + pt(x, y + h * 0.45) + " H " + rn(x + w), stroke: C.mullion, "stroke-width": hl * 1.3 });
    s += el("rect", { x: x - w * 0.07, y: y + h, width: w * 1.14, height: Math.max(1, h * 0.07), fill: C.sill });
    return s;
  }

  // A broad live oak: forked trunk under a cloud of overlapping canopies
  function oak(x, base, size, fill, trunk, light) {
    var cw = size, ch = size * 0.45, cy = base - size * 0.445;
    var d = "M" + pt(x - cw * 0.03, base) +
      " C " + pt(x - cw * 0.025, base - cw * 0.12) + " " + pt(x - cw * 0.04, cy + ch * 0.5) + " " + pt(x - cw * 0.15, cy + ch * 0.25) +
      " L " + pt(x - cw * 0.12, cy + ch * 0.2) +
      " C " + pt(x - cw * 0.03, cy + ch * 0.35) + " " + pt(x + cw * 0.03, cy + ch * 0.35) + " " + pt(x + cw * 0.13, cy + ch * 0.18) +
      " L " + pt(x + cw * 0.16, cy + ch * 0.24) +
      " C " + pt(x + cw * 0.05, cy + ch * 0.5) + " " + pt(x + cw * 0.035, base - cw * 0.12) + " " + pt(x + cw * 0.035, base) + " Z";
    var s = el("path", { d: d, fill: trunk });
    [[0, 0, 0.42, 0.5], [-0.28, 0.1, 0.26, 0.38], [0.3, 0.08, 0.27, 0.4], [-0.12, -0.3, 0.24, 0.36], [0.14, -0.32, 0.25, 0.34], [-0.44, 0.22, 0.12, 0.2], [0.45, 0.2, 0.12, 0.2]].forEach(function (b) {
      s += el("ellipse", { cx: x + b[0] * cw, cy: cy + b[1] * ch, rx: b[2] * cw, ry: b[3] * ch, fill: fill });
    });
    s += el("ellipse", { cx: x - cw * 0.12, cy: cy - ch * 0.34, rx: cw * 0.18, ry: ch * 0.16, fill: light, opacity: 0.35 });
    return s;
  }

  // House elevation: limestone body, red brick garage wing, charcoal standing-seam roof, pecan timber entry
  function houseArt(kind, w, h, mode) {
    var hero = mode === "golden", C = SCENES[hero ? "golden" : "day"];
    var g = h * 0.8, story = h * 0.2;
    var cx = w * (hero ? 0.56 : 0.5), bw = kind === "single" ? w * 0.5 : w * 0.4;
    var floors = kind === "two" ? 2 : 1, bx = cx - bw / 2, top = g - story * floors;
    var gw = bw * 0.42, gx = bx + bw, gTop = g - story * 0.9, oh = bw * 0.03;
    var hl = Math.max(0.6, story * 0.009);
    var skyId = "sky" + Math.random().toString(36).slice(2, 8);
    var s = '<svg viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="' + (hero ? "xMidYMax slice" : "xMidYMid slice") + '" xmlns="' + NS + '" aria-hidden="true" focusable="false">';
    s += '<defs><linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.sky[0] + '"/><stop offset=".62" stop-color="' + C.sky[1] + '"/><stop offset="1" stop-color="' + C.sky[2] + '"/></linearGradient></defs>';
    s += el("rect", { width: w, height: h, fill: "url(#" + skyId + ")" });

    // rolling hill, a distant tree line and the lawn
    s += el("path", { d: "M" + pt(0, g - story * 0.22) + " Q " + pt(w * 0.22, g - story * 0.64) + " " + pt(w * 0.48, g - story * 0.32) + " T " + pt(w, g - story * 0.42) + " V " + rn(h) + " H 0 Z", fill: C.hill });
    for (var i = 0; i < 15; i++) {
      var tr = story * (0.13 + ((i * 7) % 5) * 0.025);
      s += el("ellipse", { cx: w * (i / 14), cy: g - story * (0.18 + ((i * 3) % 4) * 0.04), rx: tr * 1.6, ry: tr, fill: C.far });
    }
    s += el("rect", { y: g, width: w, height: h - g, fill: C.ground });

    // live oaks behind the house
    var oaks = hero
      ? [[w * 0.03, g + story * 0.15, w * 0.36, 0], [w * 0.3, g + story * 0.03, w * 0.15, 1], [w * 0.985, g + story * 0.06, w * 0.22, 0]]
      : [[w * 0.06, g + story * 0.05, w * 0.3, 0], [w * 0.95, g + story * 0.05, w * 0.32, 1]];
    oaks.forEach(function (o) { s += oak(o[0], o[1], o[2], C.oak[o[3]], C.trunk, C.oakLight); });

    // garage wing in red brick
    s += el("rect", { x: gx, y: gTop, width: gw, height: story * 0.9, fill: C.brick });
    s += courses(gx, gTop, gw, story * 0.9, story * 0.075, C.brickLine, hl);
    s += el("rect", { x: gx, y: gTop, width: gw, height: story * 0.9, fill: "none", stroke: C.trim, "stroke-width": hl });
    s += el("path", { d: "M" + pt(gx - oh * 0.6, gTop) + " L " + pt(gx + gw / 2, g - story * 1.35) + " L " + pt(gx + gw + oh * 0.6, gTop) + " Z", fill: C.roof });
    var gdx = gx + gw * 0.12, gdw = gw * 0.76, gdh = story * 0.62;
    s += el("path", { d: "M" + pt(gdx, g) + " H " + rn(gdx + gdw) + " L " + pt(gdx + gdw + gw * 0.1, h) + " H " + rn(gdx - gw * 0.06) + " Z", fill: C.drive });
    s += el("rect", { x: gdx, y: g - gdh, width: gdw, height: gdh, fill: C.garageDoor, stroke: C.trim, "stroke-width": hl });
    s += el("path", { d: [1, 2, 3].map(function (k) { return "M" + pt(gdx, g - gdh + gdh * k / 4) + " H " + rn(gdx + gdw); }).join(" "), stroke: C.trim, "stroke-width": hl, opacity: 0.45 });

    // limestone body
    s += el("rect", { x: bx, y: top, width: bw, height: g - top, fill: C.wall });
    s += courses(bx, top, bw, g - top, story * 0.15, C.course, hl);
    s += el("rect", { x: bx, y: top, width: bw, height: g - top, fill: "none", stroke: C.trim, "stroke-width": hl });
    if (floors === 2) s += el("path", { d: "M" + pt(bx, top + story) + " H " + rn(bx + bw), stroke: C.trim, "stroke-width": hl * 2, opacity: 0.5 });

    // charcoal standing-seam roof
    var peak = top - story * (kind === "bonus" ? 1.1 : 0.75), x0 = bx - oh, x1 = bx + bw + oh;
    s += el("path", { d: "M" + pt(x0, top) + " L " + pt(cx, peak) + " L " + pt(x1, top) + " Z", fill: C.roof });
    var seams = "", step = bw * 0.045;
    for (var sx = x0 + step; sx < x1 - step * 0.5; sx += step) {
      var ys = sx <= cx ? top - (sx - x0) / (cx - x0) * (top - peak) : top - (x1 - sx) / (x1 - cx) * (top - peak);
      seams += "M" + pt(sx, top) + " V " + rn(ys + (top - ys) * 0.05) + " ";
    }
    s += el("path", { d: seams, stroke: C.seam, "stroke-width": hl });
    s += el("path", { d: "M" + pt(x0, top) + " H " + rn(x1), stroke: C.trim, "stroke-width": hl * 2.2 });
    if (kind === "bonus") s += windowSVG(cx - bw * 0.06, top - story * 0.62, bw * 0.12, story * 0.34, C, hl, hero);

    // windows (the middle ground-floor bay is the entry)
    for (var fl = 0; fl < floors; fl++) {
      var wy = top + fl * story + story * 0.26;
      for (var k = 0; k < 3; k++) {
        if (fl === floors - 1 && k === 1) continue;
        s += windowSVG(bx + bw * [0.12, 0.42, 0.72][k], wy, bw * 0.16, story * 0.44, C, hl, hero);
      }
    }

    // walk, pecan timber entry gable and front door
    var pw = bw * 0.26, px = cx - pw / 2, pTop = g - story * 0.8, pPeak = pTop - story * 0.3;
    var dw = bw * 0.12, dh = story * 0.62;
    s += el("path", { d: "M" + pt(cx - bw * 0.045, g) + " H " + rn(cx + bw * 0.045) + " L " + pt(cx + bw * 0.1, h) + " H " + rn(cx - bw * 0.1) + " Z", fill: C.walk });
    s += el("path", { d: "M" + pt(px - pw * 0.04, pTop) + " L " + pt(cx, pPeak) + " L " + pt(px + pw * 1.04, pTop) + " Z", fill: C.gable });
    s += el("rect", { x: cx - dw / 2, y: g - dh, width: dw, height: dh, fill: C.door, stroke: C.trim, "stroke-width": hl });
    s += el("path", { d: "M" + pt(cx, g - dh) + " V " + rn(g), stroke: C.trim, "stroke-width": hl, opacity: 0.7 });
    if (hero) s += el("rect", { x: cx - dw / 2, y: g - dh - story * 0.1, width: dw, height: story * 0.08, fill: C.glass });
    s += el("rect", { x: px + pw * 0.04, y: pTop, width: pw * 0.07, height: g - pTop, fill: C.timber });
    s += el("rect", { x: px + pw * 0.89, y: pTop, width: pw * 0.07, height: g - pTop, fill: C.timber });
    var tY = pTop + story * 0.02, kY = pPeak + story * 0.08;
    s += el("path", { d: "M" + pt(px + pw * 0.06, tY) + " H " + rn(px + pw * 0.94) + " M " + pt(px + pw * 0.06, tY) + " L " + pt(cx, kY) + " L " + pt(px + pw * 0.94, tY) + " M " + pt(cx, kY) + " V " + rn(tY), fill: "none", stroke: C.timber, "stroke-width": story * 0.03, "stroke-linejoin": "round" });
    s += el("path", { d: "M" + pt(px - pw * 0.1, pTop + story * 0.03) + " L " + pt(cx, pPeak - story * 0.04) + " L " + pt(px + pw * 1.1, pTop + story * 0.03), fill: "none", stroke: C.roof, "stroke-width": story * 0.075 });

    // foundation shrubs
    for (var j = 0; j <= 10; j++) {
      var sxp = bx + bw * (0.03 + j * 0.094);
      if (Math.abs(sxp - cx) < pw * 0.62) continue;
      var rx = story * (0.15 + (j % 3) * 0.03);
      s += el("ellipse", { cx: sxp, cy: g - story * 0.02, rx: rx, ry: rx * 0.68, fill: C.shrub });
    }
    return s + "</svg>";
  }

  // Wall framing at golden hour: stands in until a photo of the team or owner on site is supplied
  function teamArt(w, h) {
    var id = "tg" + Math.random().toString(36).slice(2, 8);
    var s = '<svg viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMid slice" xmlns="' + NS + '" aria-hidden="true" focusable="false">';
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A3A31"/><stop offset="1" stop-color="#2B231F"/></linearGradient>' +
      '<radialGradient id="' + id + 'g" cx=".74" cy=".42" r=".55"><stop offset="0" stop-color="#D79A62" stop-opacity=".6"/><stop offset="1" stop-color="#D79A62" stop-opacity="0"/></radialGradient></defs>';
    s += el("rect", { width: w, height: h, fill: "url(#" + id + ")" }) + el("rect", { width: w, height: h, fill: "url(#" + id + "g)" });
    var top = h * 0.2, bot = h * 0.84, sw = Math.max(5, w * 0.014);
    var ox0 = w * 0.6, ox1 = w * 0.84, hy = top + (bot - top) * 0.26, sy = top + (bot - top) * 0.66;
    for (var x = w * 0.07; x < w * 0.95; x += w * 0.068) {
      if (x > ox0 - sw && x < ox1 + sw) {
        s += el("rect", { x: x - sw / 2, y: top, width: sw, height: hy - sw * 2 - top, fill: "#9A633C" });
        s += el("rect", { x: x - sw / 2, y: sy + sw, width: sw, height: bot - sy - sw, fill: "#9A633C" });
      } else {
        s += el("rect", { x: x - sw / 2, y: top, width: sw, height: bot - top, fill: "#9A633C" });
      }
    }
    s += el("rect", { x: ox0 - sw * 1.5, y: top, width: sw, height: bot - top, fill: "#B07A4C" });
    s += el("rect", { x: ox1 + sw * 0.5, y: top, width: sw, height: bot - top, fill: "#B07A4C" });
    s += el("rect", { x: ox0 - sw * 1.5, y: hy - sw * 2, width: ox1 - ox0 + sw * 3, height: sw * 2, fill: "#B07A4C" });
    s += el("rect", { x: ox0 - sw * 0.5, y: sy, width: ox1 - ox0 + sw, height: sw, fill: "#B07A4C" });
    s += el("path", { d: "M" + pt(w * 0.08, bot) + " L " + pt(w * 0.44, top), stroke: "#B07A4C", "stroke-width": sw * 0.8 });
    s += el("rect", { x: w * 0.04, y: top - sw * 2.3, width: w * 0.92, height: sw * 1.1, fill: "#9A633C" });
    s += el("rect", { x: w * 0.04, y: top - sw * 1.15, width: w * 0.92, height: sw * 1.1, fill: "#B07A4C" });
    s += el("rect", { x: w * 0.04, y: bot, width: w * 0.92, height: sw * 1.1, fill: "#9A633C" });
    s += el("rect", { y: bot + sw * 1.1, width: w, height: h - bot - sw * 1.1, fill: "#302824" });
    s += el("rect", { y: bot + sw * 1.1, width: w, height: sw * 0.6, fill: "#5A4A3F" });
    return s + "</svg>";
  }

  /* ---------- Floor plan drawing ---------- */
  function floorPlanSVG(rooms, opts) {
    opts = opts || {};
    var compact = !!opts.compact;
    var W = 600, H = 420, pad = compact ? 12 : 20, sx = (W - pad * 2) / 100, sy = (H - pad * 2) / 100;
    var s = '<svg class="plan-svg" viewBox="0 0 ' + W + " " + H + '" xmlns="' + NS + '"' +
      (opts.label ? ' role="img" aria-label="' + opts.label + '"' : ' aria-hidden="true" focusable="false"') + ">";
    rooms.forEach(function (r) {
      var x = pad + r[0] * sx, y = pad + r[1] * sy, w = r[2] * sx, h = r[3] * sy;
      var open = r[4] === "Open to below", garage = r[4] === "Garage";
      s += el("rect", { x: x, y: y, width: w, height: h, fill: garage ? "var(--plan-garage)" : "var(--plan-fill)", stroke: "var(--plan-ink)", "stroke-width": open ? 1 : compact ? 2 : 2.5, "stroke-dasharray": open ? "6 5" : null });
      if (compact) return;
      var fs = Math.min(13, w / 7);
      s += '<text class="plan-label" x="' + rn(x + w / 2) + '" y="' + rn(y + h / 2) + '" text-anchor="middle" dominant-baseline="middle" font-size="' + rn(fs) + '" fill="var(--plan-ink)">' + r[4].toUpperCase() + "</text>";
      if (!open && w > 70 && h > 50) s += '<text class="plan-dim" x="' + rn(x + w / 2) + '" y="' + rn(y + h / 2 + 16) + '" text-anchor="middle" font-size="10" fill="var(--plan-soft)">' + Math.round(r[2] * 0.5) + "′×" + Math.round(r[3] * 0.42) + "′</text>";
    });
    s += el("rect", { x: pad, y: pad, width: W - pad * 2, height: H - pad * 2, fill: "none", stroke: "var(--plan-ink)", "stroke-width": 5 });
    return themed(s + "</svg>");
  }

  /* ---------- Site plan drawing (shared by the homepage preview and the interactive map) ---------- */
  // The streets, greenspace and lot outlines come from the generated MAP_GROUND, MAP_LABELS and LOT_SHAPES above.
  function lotPolygon(l, extra) {
    return '<polygon points="' + l.pts + '" style="fill:' + typeByKey(l.type).color + (extra || "") + '"/>';
  }

  /* ---------- Header: sticky shadow, mobile menu, active link ---------- */
  function initHeader() {
    var header = $(".site-header");
    if (!header) return;
    var burger = $(".burger", header);
    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    function setMenu(open) {
      header.classList.toggle("menu-open", open);
      if (burger) {
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      }
    }
    if (burger) burger.addEventListener("click", function () { setMenu(!header.classList.contains("menu-open")); });
    $$(".nav-links a", header).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("click", function (e) { if (!header.contains(e.target)) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("menu-open")) { setMenu(false); if (burger) burger.focus(); }
    });
    var wide = window.matchMedia("(min-width: 981px)");
    var onWide = function (e) { if (e.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide); else if (wide.addListener) wide.addListener(onWide);
  }

  function initArt() {
    $$("[data-art]").forEach(function (slot) {
      var kind = slot.getAttribute("data-art");
      var html = kind === "hero" ? houseArt("bonus", 1400, 620, "golden") : kind === "about" ? teamArt(600, 480) : "";
      if (html) slot.insertAdjacentHTML("afterbegin", html);
    });
  }

  /* ---------- Tour form (on every page) ---------- */
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function initTourForm() {
    var form = $("#tour-form");
    if (!form) return;
    var planSelect = $("#t-plan");
    if (planSelect) PLANS.forEach(function (p) {
      var o = document.createElement("option");
      o.value = p.id; o.textContent = p.n;
      planSelect.appendChild(o);
    });
    var date = $("#t-date");
    if (date) date.min = todayISO();

    function setErr(input, msg) {
      var field = input.closest(".field"), err = field && field.querySelector(".err");
      if (field) field.classList.toggle("has-error", !!msg);
      if (err) err.textContent = msg || "";
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      return !msg;
    }
    form.addEventListener("input", function (e) { if (e.target.closest(".field.has-error")) setErr(e.target, ""); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = form.elements.first, email = form.elements.email;
      var okFirst = setErr(first, first.value.trim() ? "" : "Enter your first name so we know who to expect.");
      var okEmail = setErr(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter an email address like name@example.com.");
      if (!okFirst || !okEmail) { (okFirst ? email : first).focus(); return; }
      var box = document.createElement("div"), strong = document.createElement("strong");
      box.className = "sent"; box.setAttribute("role", "status"); box.tabIndex = -1;
      strong.textContent = "Thanks, " + first.value.trim().split(/\s+/)[0] + ".";
      box.appendChild(strong);
      box.appendChild(document.createTextNode(" Your tour request is filled in. In this preview the form isn’t connected yet, so nothing was sent. On the live site it would go to the sales team."));
      form.innerHTML = "";
      form.appendChild(box);
      box.focus();
    });
  }
  function flash(input) {
    var box = input.closest(".field-box");
    if (!box) return;
    box.classList.remove("is-filled");
    void box.offsetWidth;
    box.classList.add("is-filled");
  }
  // Fill in the plan and/or lot someone asked about, then take them to the form
  function prefillTour(plan, lot) {
    var contact = $("#contact");
    if (!contact) return;
    var planSelect = $("#t-plan"), lotInput = $("#t-lot"), first = $("#t-first");
    if (plan && planSelect && planById(plan)) { planSelect.value = plan; flash(planSelect); }
    if (lot && lotInput) { lotInput.value = "Lot " + lot; flash(lotInput); }
    scrollToEl(contact);
    if (first) { try { first.focus({ preventScroll: true }); } catch (err) { first.focus(); } }
  }

  /* ---------- Full-screen image viewer: click a plan's photo or drawing to zoom in and move around ---------- */
  var zoomer = null;
  function getZoomer() {
    if (zoomer) return zoomer;
    var MAX = 6, STEP = 1.6, CLICK = 2.5;
    var d = document.createElement("dialog");
    d.className = "zoom-view";
    d.innerHTML = '<div class="zoom-stage"><img alt="" draggable="false"></div>' +
      '<div class="zoom-bar"><button type="button" data-zoom="out" aria-label="Zoom out">−</button>' +
      '<button type="button" data-zoom="in" aria-label="Zoom in">+</button>' +
      '<button type="button" class="zoom-close" data-zoom="close" aria-label="Close image">×</button></div>';
    document.body.appendChild(d);
    var stage = $(".zoom-stage", d), img = $("img", d), outBtn = $('[data-zoom="out"]', d), inBtn = $('[data-zoom="in"]', d);
    var s = 1, x = 0, y = 0, w = 0, h = 0, points = {}, moved = 0, pinched = false;

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function draw(smooth) {
      var mx = Math.max(0, (w * s - stage.clientWidth) / 2), my = Math.max(0, (h * s - stage.clientHeight) / 2);
      x = clamp(x, -mx, mx); y = clamp(y, -my, my);
      img.style.transition = smooth ? "" : "none";
      img.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
      stage.classList.toggle("is-zoomed", s > 1.01);
      outBtn.disabled = s <= 1.01; inBtn.disabled = s >= MAX - .01;
    }
    // Fit the whole image on screen
    function fit() {
      if (!d.open || !img.naturalWidth) return;
      var pad = stage.clientWidth < 700 ? 24 : 120;
      var k = Math.min((stage.clientWidth - Math.min(pad, 48)) / img.naturalWidth, (stage.clientHeight - pad) / img.naturalHeight);
      w = img.naturalWidth * k; h = img.naturalHeight * k;
      img.style.width = w + "px"; img.style.height = h + "px";
      s = 1; x = y = 0; draw(false);
    }
    // Zoom to a level while keeping the spot under (cx, cy) still
    function zoomTo(next, cx, cy, smooth) {
      var r = stage.getBoundingClientRect();
      var px = (cx == null ? 0 : cx - r.left - r.width / 2), py = (cy == null ? 0 : cy - r.top - r.height / 2);
      next = clamp(next, 1, MAX);
      x = px - (px - x) * next / s; y = py - (py - y) * next / s; s = next;
      draw(smooth);
    }
    function list() { return Object.keys(points).map(function (k) { return points[k]; }); }

    img.addEventListener("load", fit);
    window.addEventListener("resize", fit);
    stage.addEventListener("wheel", function (e) {
      e.preventDefault();
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      zoomTo(s * Math.exp(-clamp(dy, -150, 150) * (e.ctrlKey ? .008 : .002)), e.clientX, e.clientY, false);
    }, { passive: false });
    stage.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      if (!list().length) { moved = 0; pinched = false; }
      points[e.pointerId] = { x: e.clientX, y: e.clientY, onImage: e.target === img };
      if (list().length > 1) pinched = true;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener("pointermove", function (e) {
      var p = points[e.pointerId];
      if (!p) return;
      var before = list().map(function (q) { return { x: q.x, y: q.y }; });
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      var now = list();
      if (now.length === 2) {
        var d0 = Math.hypot(before[0].x - before[1].x, before[0].y - before[1].y), d1 = Math.hypot(now[0].x - now[1].x, now[0].y - now[1].y);
        x += dx / 2; y += dy / 2;
        zoomTo(s * (d0 ? d1 / d0 : 1), (now[0].x + now[1].x) / 2, (now[0].y + now[1].y) / 2, false);
      } else if (s > 1 && moved > 6) {
        stage.classList.add("is-dragging");
        x += dx; y += dy; draw(false);
      }
    });
    function lift(e) {
      var p = points[e.pointerId];
      if (!p) return;
      delete points[e.pointerId];
      if (list().length) return;
      stage.classList.remove("is-dragging");
      if (e.type !== "pointerup" || moved > 6 || pinched) return;
      // A plain click: zoom in on that spot, zoom back out, or close when it lands beside the image
      if (s > 1.01) zoomTo(1, null, null, true);
      else if (p.onImage) zoomTo(CLICK, e.clientX, e.clientY, true);
      else d.close();
    }
    stage.addEventListener("pointerup", lift);
    stage.addEventListener("pointercancel", lift);
    d.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-zoom]") : null;
      if (!b) return;
      var act = b.getAttribute("data-zoom");
      if (act === "close") d.close(); else zoomTo(act === "in" ? s * STEP : s / STEP, null, null, true);
    });
    d.addEventListener("keydown", function (e) {
      var move = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
      if (e.key === "+" || e.key === "=") zoomTo(s * STEP, null, null, true);
      else if (e.key === "-") zoomTo(s / STEP, null, null, true);
      else if (move) { x += move[0]; y += move[1]; draw(true); }
      else return;
      e.preventDefault();
    });
    d.addEventListener("close", function () { points = {}; stage.classList.remove("is-dragging"); });
    zoomer = { open: function (src, alt) {
      d.setAttribute("aria-label", alt);
      img.alt = alt;
      d.showModal();
      if (img.getAttribute("src") !== src) { img.style.width = img.style.height = "0"; img.src = src; }
      fit();
    } };
    return zoomer;
  }

  /* ---------- Floor plan dialog with level switching ---------- */
  function getModal() {
    if (modal) return modal;
    modal = document.getElementById("plan-modal");
    if (!modal) {
      modal = document.createElement("dialog");
      modal.id = "plan-modal";
      modal.className = "plan-modal";
      document.body.appendChild(modal);
    }
    modal.setAttribute("aria-labelledby", "pm-title");
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    return modal;
  }
  function closeModal() {
    if (!modal || !modal.open) return;
    if (typeof modal.close === "function") modal.close(); else modal.removeAttribute("open");
  }
  function openPlan(id) {
    var p = planById(id);
    if (!p) return;
    var m = getModal(), fit = lotsThatFit(p.id).length;
    // Views: the exterior rendering, a second exterior if there is one, then each floor plan drawing the team has supplied
    var views = [{ label: "Exterior", img: p.img, alt: p.n + " exterior rendering" }];
    if (p.side) views.push({ label: "Exterior 2", img: p.side, alt: p.n + " exterior rendering, second view" });
    if (p.third) views.push({ label: "Exterior 3", img: p.third, alt: p.n + " exterior rendering, third view" });
    views = views.concat((p.floors || []).map(function (f) {
      return { label: f.label, img: f.img, alt: p.n + ", " + f.label.toLowerCase() + " plan", plan: true };
    }));
    var tabs = views.length > 1 ? '<div class="levels" role="group" aria-label="Plan views">' + views.map(function (v, i) {
      return '<button type="button" data-view="' + i + '" aria-pressed="' + (i === 0) + '">' + v.label + "</button>";
    }).join("") + "</div>" : "";
    m.innerHTML = '<button class="pm-close" type="button" aria-label="Close floor plan">×</button>' +
      '<div class="pm"><div class="pm-draw">' + tabs + '<div class="pm-photo"><button type="button" class="pm-zoom"><img src="' + previewOf(p.img) + '" alt="' + views[0].alt + '"><span class="pm-zoom-hint">Zoom in</span></button></div>' +
      (p.floors ? "" : '<p class="pm-note">Floor plan drawings coming soon</p>') + "</div>" +
      '<div class="pm-info"><span class="kicker">' + p.cat + '</span><h2 id="pm-title">' + p.n + "</h2>" + planPriceLine(p) + '<p class="pm-desc">' + p.d + "</p>" + specsHTML(p) +
      (p.rooms ? '<dl class="pm-rooms">' + p.rooms.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + "</dl>" : "") +
      '<ul class="pm-list"><li>Labeled ' + p.code + " on the Lavon Ridge site plan</li><li>Planned for " + fit + " of " + LOTS.length + " lots in Lavon Ridge</li></ul>" +
      '<div class="pm-actions"><a class="btn btn-red arrow" href="site-plan.html?plan=' + p.id + '" data-show-lots="' + p.id + '">Show its lots</a>' +
      '<a class="btn btn-ghost-dark" href="#contact" data-tour-plan="' + p.id + '">Tour this plan</a></div></div></div>';
    var frame = $(".pm-photo", m), pic = $(".pm-photo img", m), viewButtons = $$("[data-view]", m), current;
    // Show the small photo right away, then swap in the full-size one once it has downloaded
    function showView(v) {
      current = v;
      pic.alt = v.alt;
      frame.classList.toggle("is-plan", !!v.plan);
      if (v.plan) { pic.src = v.img; return; }
      pic.src = previewOf(v.img);
      var full = new Image();
      full.onload = function () { if (current === v) pic.src = v.img; };
      full.src = v.img;
    }
    showView(views[0]);
    viewButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        viewButtons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        showView(views[parseInt(b.getAttribute("data-view"), 10)]);
      });
    });
    $(".pm-close", m).addEventListener("click", closeModal);
    $(".pm-zoom", m).addEventListener("click", function () { getZoomer().open(current.img, current.alt); });
    if (!m.open) { if (typeof m.showModal === "function") m.showModal(); else m.setAttribute("open", ""); }
  }

  /* ---------- Homepage ---------- */
  function initFeaturedPlans() {
    var row = $("#featured-plans");
    if (!row) return;
    FEATURED_PLANS.forEach(function (f) {
      var p = planById(f.id);
      if (!p) return;
      var a = document.createElement("a");
      a.className = "plan-feature";
      a.href = "floor-plans.html?plan=" + p.id;
      a.setAttribute("aria-label", p.n + " model home: " + p.bd + " beds, " + p.ba + " baths, " + num(p.sf) + " square feet");
      a.innerHTML = '<div class="photo">' + planPhoto(p) + "</div>" +
        '<div class="body"><h3>' + p.n + "</h3>" + statLine(p) + '<span class="more">View floor plan →</span></div>';
      row.appendChild(a);
    });
  }
  function initSitePreview() {
    var svg = $("#site-preview");
    if (!svg) return;
    svg.setAttribute("viewBox", "0 0 " + MAP_W + " " + MAP_H);
    var lots = LOTS.map(function (l) { return lotPolygon(l, ";stroke:var(--map-land);stroke-width:2;stroke-linejoin:round"); }).join("");
    svg.innerHTML = MAP_GROUND + lots;
    var legend = $("#preview-legend");
    if (legend) legend.innerHTML = HOME_TYPES.map(function (t) {
      return '<li><i class="swatch" style="background:' + t.color + '"></i>' + t.label + " <b>" + lotsOfType(t.key).length + "</b></li>";
    }).join("");
  }
  function initFeaturedHomes() {
    var row = $("#featured-homes");
    if (!row) return;
    HOMES.filter(function (h) { return h.featured; }).forEach(function (h) {
      var p = planById(h.plan), a = document.createElement("a");
      a.className = "home-feature";
      a.href = "move-in-ready.html#lot-" + h.lot;
      a.innerHTML = '<div class="slot">' + planPhoto(p, p.n + " exterior rendering for " + homeTitle(h)) + "</div>" +
        '<div class="body"><div class="row"><h3>' + homeTitle(h) + '</h3><span class="badge">Ready this season</span></div>' +
        '<p class="plan-price">' + homePrice(h) + " <span>· " + p.n + "</span></p>" + moveInLine(h) + statLine(p) + "</div>";
      row.appendChild(a);
    });
  }
  // The finder is a real GET form to floor-plans.html; this only drops empty choices from the URL
  function initFinder() {
    var form = $("#finder");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = new URLSearchParams();
      ["beds", "size"].forEach(function (name) {
        var field = form.elements[name];
        if (field && field.value) q.set(name, field.value);
      });
      if (form.elements.office && form.elements.office.checked) q.set("office", "1");   // "Includes office"
      var s = q.toString();
      window.location.href = form.getAttribute("action") + (s ? "?" + s : "") + "#plans";
    });
  }

  /* ---------- Detail pages: at-a-glance panels ---------- */
  function initGlance() {
    $$("[data-glance]").forEach(function (dl) {
      var kind = dl.getAttribute("data-glance"), rows = [];
      function range(list) { return num(Math.min.apply(null, list)) + "–" + num(Math.max.apply(null, list)); }
      if (kind === "plans") {
        rows = [["Floor plans", PLANS.length], ["Home types", STYLES.length],
          ["Square feet", range(PLANS.map(function (p) { return p.sf; }))],
          ["Bathrooms", PLANS.map(function (p) { return p.ba; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(", ")]];
      } else if (kind === "site") {
        rows = [["Homesites", LOTS.length], ["3-bed homesites", lotsOfType("bed3").length],
          ["4-bed homesites", lotsOfType("bed4").length], ["Duplexes", lotsOfType("town").length]];
      } else if (kind === "homes") {
        var prices = HOMES.map(function (h) { return h.price; }).filter(function (v) { return typeof v === "number"; });
        rows = [["Homes", HOMES.length], ["Starting from", prices.length ? money(Math.min.apply(null, prices)) : "Coming soon"],
          ["Square feet", range(HOMES.map(function (h) { return planById(h.plan).sf; }))],
          ["Lots", lotRanges(HOMES.map(function (h) { return h.lot; }))]];
      }
      dl.innerHTML = rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
    });
  }

  /* ---------- Floor plans page: filters, cards, deep links ---------- */
  function initPlansPage() {
    var grid = $("#plans-grid");
    if (!grid) return;
    var chips = $$("#style-chips [data-style]"), beds = $("#fp-beds"), size = $("#fp-size"), office = $("#fp-office"), countEl = $("#plan-count");
    var DEFAULT = { style: "All", beds: 0, size: "any", office: false };
    var state = { style: "All", beds: 0, size: "any", office: false };
    var qStyle = params.get("style"), qBeds = parseFloat(params.get("beds")), qSize = params.get("size");
    if (STYLES.indexOf(qStyle) > -1) state.style = qStyle;
    if ([3, 4].indexOf(qBeds) > -1) state.beds = qBeds;
    if (["s", "m", "l"].indexOf(qSize) > -1) state.size = qSize;
    if (params.get("office") === "1") state.office = true;   // floor-plans.html?office=1 starts with "Includes office" checked

    // Model homes row above the filters
    var modelRow = $("#model-plans");
    if (modelRow) FEATURED_PLANS.forEach(function (f) {
      var p = planById(f.id);
      if (!p) return;
      var card = document.createElement("article");
      card.className = "model-card";
      card.innerHTML = '<button type="button" class="slot slot-btn" data-open-plan="' + p.id + '" aria-label="View the ' + shortName(p) + ' model home floor plan">' + planPhoto(p) + '<span class="badge model-badge">Model home</span></button>' +
        '<div class="model-card-body"><h3>' + p.n + "</h3>" + planPriceLine(p) + statLine(p) +
        '<button class="btn btn-red btn-sm arrow" type="button" data-open-plan="' + p.id + '" aria-label="View the ' + shortName(p) + ' model home floor plan">View floor plan</button></div>';
      modelRow.appendChild(card);
    });
    function isModel(p) { return FEATURED_PLANS.some(function (f) { return f.id === p.id; }); }

    var cards = PLANS.map(function (p) {
      var card = document.createElement("article");
      card.className = "plan-card";
      card.id = "plan-" + p.id;
      card.innerHTML = '<button type="button" class="slot slot-btn" data-open-plan="' + p.id + '" aria-label="View the ' + shortName(p) + ' floor plan">' + planPhoto(p) + '<span class="tag">' + p.cat + "</span>" +
        (isModel(p) ? '<span class="badge model-badge">Model home</span>' : "") + "</button>" +
        '<div class="plan-card-body"><div class="plan-card-head"><h3>' + p.n + "</h3></div>" + planPriceLine(p) +
        '<p class="plan-card-desc">' + p.d + "</p>" + specsHTML(p) +
        '<div class="plan-card-actions"><button class="btn btn-red btn-sm arrow" type="button" data-open-plan="' + p.id + '" aria-label="View the ' + shortName(p) + ' floor plan">View floor plan</button>' +
        '<a class="text-link" href="site-plan.html?plan=' + p.id + '" aria-label="See the ' + lotsThatFit(p.id).length + " lots planned for " + p.n + '">On ' + lotsThatFit(p.id).length + " of " + LOTS.length + " lots</a></div></div>";
      grid.appendChild(card);
      return card;
    });
    var empty = document.createElement("p");
    empty.className = "empty-state";
    empty.hidden = true;
    empty.innerHTML = 'No plans match those choices. <button type="button" class="text-link" data-clear-filters>Clear filters</button>';
    grid.appendChild(empty);

    // Bedrooms match exactly
    function bedsOk(p, n) { return !n || n === p.bd; }
    function sizeOk(sf, s) { return s === "any" || (s === "s" && sf < 1800) || (s === "m" && sf >= 1800 && sf <= 2100) || (s === "l" && sf > 2100); }
    function apply() {
      chips.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-style") === state.style)); });
      beds.value = String(state.beds); size.value = state.size;
      if (office) office.checked = state.office;
      var shown = 0;
      PLANS.forEach(function (p, i) {
        var ok = (state.style === "All" || p.cat === state.style) && bedsOk(p, state.beds) && sizeOk(p.sf, state.size) && (!state.office || !!p.office);
        cards[i].hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
      var filtered = state.style !== DEFAULT.style || state.beds || state.size !== DEFAULT.size || state.office;
      countEl.innerHTML = "Showing " + shown + " of " + PLANS.length + " plans" + (filtered ? '<button type="button" class="text-link" data-clear-filters>Clear filters</button>' : "");
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { state.style = b.getAttribute("data-style"); apply(); }); });
    beds.addEventListener("change", function () { state.beds = parseFloat(beds.value) || 0; apply(); });
    size.addEventListener("change", function () { state.size = size.value; apply(); });
    if (office) office.addEventListener("change", function () { state.office = office.checked; apply(); });
    grid.parentNode.addEventListener("click", function (e) {
      if (!e.target.closest("[data-clear-filters]")) return;
      state = { style: "All", beds: 0, size: "any", office: false };
      apply();
    });
    apply();

    // floor-plans.html?plan=heron opens that plan's detail
    var planParam = params.get("plan");
    if (planById(planParam)) {
      var target = document.getElementById("plan-" + planParam);
      if (target) target.scrollIntoView({ block: "center" });
      openPlan(planParam);
    }
  }

  /* ---------- Site plan page: interactive map ---------- */
  function initSitePlan() {
    var map = $("#map");
    if (!map) return null;
    var card = $("#lot-card"), legend = $("#legend"), fitSelect = $("#fit-plan"), stats = $("#sp-stats");
    var shown = {}, planFocus = null, selected = null, lotEls = {};
    HOME_TYPES.forEach(function (t) { shown[t.key] = true; });

    map.setAttribute("viewBox", "0 0 " + MAP_W + " " + MAP_H);
    map.innerHTML = MAP_GROUND;
    var layer = document.createElementNS(NS, "g");
    layer.setAttribute("class", "lots");
    LOTS.forEach(function (l) {
      var t = typeByKey(l.type), g = document.createElementNS(NS, "g");
      g.setAttribute("class", "lot type-" + l.type + (t.darkText ? " dark-text" : ""));
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-pressed", "false");
      g.setAttribute("aria-label", "Lot " + l.n + ", " + (l.plan === "D" ? "" : "plan " + l.plan + ", ") + t.label);
      g.innerHTML = lotPolygon(l) + '<text x="' + l.tx + '" y="' + l.ty + '" text-anchor="middle">' + l.n + "</text>";
      g.addEventListener("click", function () { selectLot(l.n, true); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectLot(l.n, true); } });
      g.addEventListener("mouseenter", function () { ring(hoverRing, l); });
      g.addEventListener("mouseleave", function () { ring(hoverRing, null); });
      // Hover card follows a mouse pointer; touch taps go straight to the lot card instead
      g.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") showTip(l, e.clientX, e.clientY, false); });
      g.addEventListener("pointerleave", function () { hideTip(); });
      g.addEventListener("focus", function () {
        var kb = g.matches && g.matches(":focus-visible");
        ring(focusRing, kb ? l : null);
        if (kb) { var r = g.getBoundingClientRect(); showTip(l, r.left + r.width / 2, r.top, true); }
      });
      g.addEventListener("blur", function () { ring(focusRing, null); hideTip(); });
      layer.appendChild(g);
      lotEls[l.n] = g;
    });
    map.appendChild(layer);
    // Lots share edges, so hover, selected and keyboard-focus outlines are drawn on top of every lot
    var rings = document.createElementNS(NS, "g");
    rings.setAttribute("class", "lot-rings");
    rings.setAttribute("pointer-events", "none");
    rings.innerHTML = '<polygon class="ring-hover"/><polygon class="ring-selected"/><polygon class="ring-focus"/>';
    map.appendChild(rings);
    var hoverRing = $(".ring-hover", rings), selRing = $(".ring-selected", rings), focusRing = $(".ring-focus", rings);
    function ring(shape, l) {
      if (l) { shape.setAttribute("points", l.pts); shape.style.display = ""; }
      else shape.style.display = "none";
    }
    ring(hoverRing, null); ring(selRing, null); ring(focusRing, null);

    // Hover card: Lot # · beds · baths, then plan, size, home type and move-in status
    var frame = map.closest(".map-frame") || map.parentNode, tip = document.createElement("div"), tipLot = null;
    tip.className = "lot-tip";
    tip.setAttribute("aria-hidden", "true");   // the same facts are in each lot's label and in the lot card
    tip.hidden = true;
    frame.appendChild(tip);
    function tipHTML(l, keyboard) {
      var t = typeByKey(l.type), p = l.fits.length ? planById(l.fits[0]) : null, home = homeByLot(l.n);
      var beds = p ? (p.bdText ? p.bdText + " Bed" : p.bd + " Bed") : (t.beds.length ? t.beds[0] + " Bed" : "");
      var head = "<strong>Lot " + l.n + "</strong>" + (l.type === "town" ? " · Duplex" : "") + (beds ? " · " + beds : "") +
        (p ? " · " + p.ba + " Bath" : "") + (l.type === "town" && p ? " per home" : "");
      return '<p class="lt-head">' + head + "</p>" +
        (p ? '<p class="lt-plan">' + p.n + " · " + num(p.sf) + " sq ft</p>" : '<p class="lt-plan">Plan ' + l.plan + "</p>") +
        '<p class="lt-type"><i style="background:' + t.color + '"></i>' + t.label + "</p>" +
        (home ? '<p class="lt-home">Move-in ready soon' + (isSet(home.addr) ? " · " + titleCase(home.addr) : "") + "</p>" : "") +
        '<p class="lt-hint">' + (keyboard ? "Press Enter for details" : "Click for details") + "</p>";
    }
    function showTip(l, x, y, keyboard) {
      if (tipLot !== l.n) { tip.innerHTML = tipHTML(l, keyboard); tipLot = l.n; }
      tip.hidden = false;
      var f = frame.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var left = x - f.left + 14, top = y - f.top - h - 14;
      if (left + w > f.width - 6) left = x - f.left - w - 14;   // flip left near the right edge
      if (left < 6) left = 6;
      if (top < 6) top = y - f.top + 20;                         // drop below the pointer near the top
      tip.style.left = Math.round(left) + "px";
      tip.style.top = Math.round(top) + "px";
    }
    function hideTip() { tip.hidden = true; tipLot = null; }
    map.addEventListener("pointerleave", hideTip);
    var overlay = document.createElementNS(NS, "g");
    overlay.setAttribute("class", "map-overlay");
    overlay.setAttribute("pointer-events", "none");
    overlay.innerHTML = MAP_LABELS;
    map.appendChild(overlay);

    HOME_TYPES.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-pressed", "true");
      b.innerHTML = '<i class="swatch" style="background:' + t.color + '"></i>' + t.label + " (" + lotsOfType(t.key).length + ")";
      b.addEventListener("click", function () { shown[t.key] = !shown[t.key]; b.setAttribute("aria-pressed", String(shown[t.key])); applyDim(); });
      legend.appendChild(b);
    });
    PLANS.forEach(function (p) {
      var o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.n + " (" + lotsThatFit(p.id).length + " lots)";
      fitSelect.appendChild(o);
    });
    fitSelect.addEventListener("change", function () { focusPlan(fitSelect.value || null); });

    function applyDim() {
      LOTS.forEach(function (l) {
        var on = shown[l.type] && (!planFocus || l.fits.indexOf(planFocus) > -1);
        lotEls[l.n].classList.toggle("is-dim", !on);
      });
    }
    function focusPlan(id) {
      planFocus = planById(id) ? id : null;
      fitSelect.value = planFocus || "";
      applyDim();
      renderCard();
    }
    function row(k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; }
    function renderCard() {
      var focusNote = planFocus ? '<div class="focus-note"><p>Showing the ' + lotsThatFit(planFocus).length + " lots planned for <b>" + planById(planFocus).n + "</b>.</p>" +
        '<button type="button" class="text-link" data-clear-plan>Show all lots</button></div>' : "";
      var l = selected ? lotByNumber(selected) : null;
      if (!l) {
        card.innerHTML = '<span class="kicker">Lavon Ridge</span><h2>Explore the lots</h2><p class="hint">Tap any lot on the map to meet the home planned for it.</p>' + focusNote;
        return;
      }
      var t = typeByKey(l.type), home = homeByLot(l.n);
      var rows = (t.bedText ? row("Bedrooms", t.bedText) + row("Bathrooms", "3") : "") + (home ? row("Building now", planById(home.plan).n) : "");
      var html = '<span class="status"><i style="background:' + t.color + '"></i>' + t.label + "</span><h2>Lot " + l.n + "</h2>" + (rows ? "<dl>" + rows + "</dl>" : "");
      if (home) html += '<p class="hint">This home will be move-in ready soon. <a class="text-link" href="move-in-ready.html#lot-' + l.n + '">See this home</a></p>';
      if (l.fits.length) {
        html += '<div><span class="kicker">Floor plan</span><div class="fits">' +
          l.fits.map(function (id) { return '<button type="button" data-open-plan="' + id + '">' + planById(id).n + "</button>"; }).join("") + "</div></div>";
      } else if (l.type === "town") {
        html += '<p class="hint">Duplex floor plans are not on the Floor Plans page yet.</p>';
      } else {
        html += '<p class="hint">This lot is planned for Plan ' + l.plan + ". Its details are coming soon.</p>";
      }
      html += '<a class="btn btn-red arrow" href="#contact" data-tour-lot="' + l.n + '"' + (home ? ' data-tour-plan="' + home.plan + '"' : "") + ">Ask about Lot " + l.n + "</a>";
      card.innerHTML = html + focusNote;
    }
    function selectLot(n, fromUser) {
      var l = lotByNumber(n);
      if (!l) return;
      if (selected && lotEls[selected]) { lotEls[selected].classList.remove("is-selected"); lotEls[selected].setAttribute("aria-pressed", "false"); }
      selected = n;
      lotEls[n].classList.add("is-selected");
      lotEls[n].setAttribute("aria-pressed", "true");
      ring(selRing, l);
      renderCard();
      if (fromUser && window.innerWidth <= 980) card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }
    renderCard();
    // Total homes: one home per lot, plus a second home on each duplex lot
    stats.innerHTML = row("Total homes", LOTS.length + lotsOfType("town").length) + row("Home types", HOME_TYPES.length) + row("Duplexes", lotsOfType("town").length);
    return { select: selectLot, focusPlan: focusPlan, section: $("#map-section") || map };
  }

  /* ---------- Move-in ready page ---------- */
  function initHomesPage() {
    var grid = $("#homes-grid");
    if (!grid) return;
    // Shown in lot order
    HOMES.slice().sort(function (a, b) { return a.lot - b.lot; }).forEach(function (h) {
      var p = planById(h.plan), card = document.createElement("article");
      card.className = "home-card";
      card.id = "lot-" + h.lot;
      card.innerHTML = '<button type="button" class="slot slot-btn" data-open-plan="' + p.id + '" aria-label="View the ' + shortName(p) + ' floor plan for ' + homeTitle(h) + '">' + planPhoto(p, p.n + " exterior rendering for " + homeTitle(h)) + '<span class="badge">Ready this season</span></button>' +
        '<div class="home-card-body"><p class="addr-line">Lot ' + h.lot + " · " + homeStreet(h) + "</p><h3>" + homeTitle(h) + "</h3>" +
        '<p class="price">' + homePrice(h) + "</p>" + moveInLine(h) + '<p class="plan-line">' + p.n + " floor plan · " + p.cat + "</p>" + specsHTML(p) +
        '<p class="plan-card-desc">' + p.d + "</p>" +
        '<div class="home-card-actions"><a class="btn btn-red btn-sm arrow" href="#contact" data-tour-lot="' + h.lot + '" data-tour-plan="' + p.id + '">Ask about this home</a>' +
        '<a class="text-link" href="site-plan.html?lot=' + h.lot + '">See Lot ' + h.lot + " on the site plan</a>" +
        '<button type="button" class="text-link" data-open-plan="' + p.id + '">View the ' + shortName(p) + " floor plan</button></div></div>";
      grid.appendChild(card);
    });
  }

  /* ---------- One click handler for actions that appear on several pages ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-open-plan],[data-show-lots],[data-tour-plan],[data-tour-lot],[data-select-lot],[data-clear-plan]");
    if (!t) return;
    if (t.hasAttribute("data-open-plan")) { e.preventDefault(); openPlan(t.getAttribute("data-open-plan")); return; }
    if (t.hasAttribute("data-show-lots")) {
      // On the site plan page, highlight in place; elsewhere the link opens site-plan.html?plan=...
      if (sitePlan) { e.preventDefault(); closeModal(); sitePlan.focusPlan(t.getAttribute("data-show-lots")); scrollToEl(sitePlan.section); }
      return;
    }
    if (t.hasAttribute("data-tour-plan") || t.hasAttribute("data-tour-lot")) {
      if ($("#contact")) { e.preventDefault(); closeModal(); prefillTour(t.getAttribute("data-tour-plan"), t.getAttribute("data-tour-lot")); }
      return;
    }
    if (t.hasAttribute("data-select-lot") && sitePlan) { e.preventDefault(); sitePlan.select(parseInt(t.getAttribute("data-select-lot"), 10), true); return; }
    if (t.hasAttribute("data-clear-plan") && sitePlan) sitePlan.focusPlan(null);
  });

  /* ---------- Homepage hero reel: play clips in order, crossfade, loop ---------- */
  function initHeroReel() {
    var art = $("[data-hero-reel]");
    if (!art || reduceMotion) return; // reduced motion keeps the still photo, and no video downloads
    // Phones (upright or sideways) also keep the still photo
    if (window.matchMedia && window.matchMedia("(max-width: 760px), (max-height: 500px) and (pointer: coarse)").matches) return;
    var clips = Array.prototype.slice.call(art.querySelectorAll("video[data-src]"));
    if (!clips.length) return;
    var FADE = 1.2, cur = -1, busy = false, z = 1, pending = -1, away = false;

    clips.forEach(function (v, i) {
      v.muted = true;
      v.playsInline = true;
      v.preload = i === 0 ? "auto" : "metadata";
      v.src = v.getAttribute("data-src");
      // Fade a clip in once it is really playing (more reliable than play()'s promise)
      v.addEventListener("playing", function () { if (pending === i) { pending = -1; started(i); } });
      // Start the next clip just before this one ends so the two overlap during the fade
      v.addEventListener("timeupdate", function () {
        if (i === cur && !busy && v.duration && v.currentTime >= v.duration - FADE) next();
      });
      v.addEventListener("ended", function () { if (i === cur && !busy) next(); });
      v.addEventListener("error", function () { v.failed = true; if (i === cur) next(); });
    });

    function started(i) {
      var v = clips[i], prev = cur >= 0 ? clips[cur] : null;
      v.style.zIndex = ++z; // new clip fades in on top; the old one stays underneath until hidden
      v.classList.add("is-on");
      cur = i; busy = false;
      if (prev && prev !== v) setTimeout(function () { prev.classList.remove("is-on"); prev.pause(); prev.resume = false; }, FADE * 1000 + 50);
      var n = clips[(i + 1) % clips.length];
      if (n.preload !== "auto") { n.preload = "auto"; n.load(); }
    }
    function show(i) {
      var v = clips[i];
      if (v.failed) { if (clips.every(function (c) { return c.failed; })) return; cur = i; return next(); }
      busy = true;
      pending = i;
      try { v.currentTime = 0; } catch (e) {}
      var p = v.play();
      // Autoplay blocked (e.g. phone low-power mode): the photo stays, and we try again when the page is shown
      if (p && p.catch) p.catch(function () { if (!away && pending === i && v.paused) { busy = false; pending = -1; waitToRetry(i); } });
    }
    function waitToRetry(i) {
      var retry = function () {
        if (away || document.visibilityState !== "visible") return;
        document.removeEventListener("visibilitychange", retry);
        document.removeEventListener("pointerdown", retry);
        if (pending === -1 && !busy) show(i);
      };
      document.addEventListener("visibilitychange", retry);
      document.addEventListener("pointerdown", retry);
    }
    function next() { show((cur + 1) % clips.length); }
    // Pause while the hero is scrolled out of view or the tab is in the background; pick up where it left off after
    var inView = true;
    function sync() {
      var gone = !inView || document.visibilityState !== "visible";
      if (gone === away) return;
      away = gone;
      clips.forEach(function (v) {
        if (gone) { v.resume = !v.paused; v.pause(); return; }
        if (!v.resume) return;
        v.resume = false;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; sync(); }).observe(art);
    }
    document.addEventListener("visibilitychange", sync);
    show(0);
  }

  /* ---------- Run ---------- */
  initHeader();
  initHeroReel();
  initArt();
  initTourForm();
  initGlance();
  initFeaturedPlans();
  initSitePreview();
  initFeaturedHomes();
  initFinder();
  initPlansPage();
  sitePlan = initSitePlan();
  initHomesPage();

  // site-plan.html?plan=heron highlights lots that fit; ?lot=12 selects a lot
  if (sitePlan) {
    var lotParam = parseInt(params.get("lot"), 10), planParam = params.get("plan");
    if (planById(planParam)) sitePlan.focusPlan(planParam);
    if (lotByNumber(lotParam)) sitePlan.select(lotParam, false);
    if (planById(planParam) || lotByNumber(lotParam)) sitePlan.section.scrollIntoView({ block: "start" });
  }

  // Cards built by this script (for example move-in-ready.html#lot-4) need help reaching their anchor
  if (window.location.hash.length > 1) {
    var hashTarget = null;
    try { hashTarget = document.getElementById(decodeURIComponent(window.location.hash.slice(1))); } catch (err) { hashTarget = null; }
    if (hashTarget && (hashTarget.classList.contains("home-card") || hashTarget.classList.contains("plan-card"))) {
      hashTarget.classList.add("is-target");
      hashTarget.scrollIntoView({ block: "start" });
    }
  }
})();
