/* Outcast Baseball
   Volunteers usually do not need to edit this file.
   Content lives in js/config.js, js/events.js, js/roster.js,
   js/documents.js, js/photos.js, and the HTML pages. */

(function () {
  var ZONE = "America/New_York";
  var GROUP_ORDER = ["Registration", "Forms", "Rules", "Other"];

  document.addEventListener("DOMContentLoaded", function () {
    var cfg = window.OUTCAST || {};
    applyChrome(cfg);
    setupNav();
    setupMailForms(cfg);
    setupDonate(cfg);
    if (document.getElementById("next-event-title")) renderHome();
    if (document.getElementById("event-list")) renderSchedule(cfg);
    if (document.getElementById("coach-list")) renderTeam();
    if (document.getElementById("doc-groups")) renderDocs();
    if (document.getElementById("photo-grid")) renderGallery();
  });

  function applyChrome(cfg) {
    var email = clean(cfg.email) || "webadmin@outcastbaseball.com";
    var year = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, year: "numeric" }).format(new Date());

    each(".js-year", function (node) {
      node.textContent = year;
    });
    each(".js-email", function (link) {
      link.textContent = email;
      link.href = "mailto:" + email;
    });

    var facebook = clean(cfg.facebook);
    if (facebook) {
      each(".js-facebook", function (link) {
        link.href = facebook;
      });
    }

    var instagram = clean(cfg.instagram);
    if (instagram) {
      each(".js-instagram", function (link) {
        link.href = instagram;
      });
    }

    var teamEmail = clean(cfg.teamEmail);
    each(".js-team-email", function (link) {
      if (!teamEmail) return;
      link.textContent = teamEmail;
      link.href = "mailto:" + teamEmail;
    });

    var phone = clean(cfg.phone);
    each(".js-phone-row", function (row) {
      var link = row.querySelector(".js-phone");
      if (!phone || !link) return;
      link.textContent = phone;
      link.href = "tel:" + phone.replace(/[^\d+]/g, "");
      row.hidden = false;
    });

    var address = clean(cfg.address);
    each(".js-address", function (node) {
      if (!address) return;
      node.textContent = address;
      node.hidden = false;
    });

    var field = clean(cfg.homeField);
    each(".js-field", function (node) {
      if (!field) return;
      node.textContent = field;
      node.hidden = false;
    });
  }

  function setupNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("nav-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1180) setOpen(false);
    });
  }

  function setupMailForms(cfg) {
    var email = clean(cfg.email) || "webadmin@outcastbaseball.com";
    var endpoint = clean(cfg.formEndpoint);

    each(".js-mail-form", function (form) {
      form.action = "mailto:" + email;
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var status = form.querySelector(".form-status");
        var data = new FormData(form);
        if (clean(data.get("company"))) {
          setStatus(status, "Message sent.", false);
          form.reset();
          return;
        }

        var name = clean(data.get("name"));
        var from = clean(data.get("email"));
        var phone = clean(data.get("phone"));
        var topic = clean(data.get("topic")) || clean(form.getAttribute("data-topic")) || "Website message";
        var message = clean(data.get("message")).slice(0, 2000);

        if (!name || !from || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) {
          setStatus(status, "Add your name, a valid email, and a message.", true);
          return;
        }

        if (endpoint.indexOf("https://") === 0) {
          setStatus(status, "Sending…", false);
          fetch(endpoint, {
            method: "POST",
            headers: { Accept: "application/json", "Content-Type": "application/json" },
            body: JSON.stringify({ name: name, email: from, phone: phone, topic: topic, message: message })
          }).then(function (response) {
            if (!response.ok) throw new Error("Request failed");
            form.reset();
            setStatus(status, "Message sent. The team will reply at the email you entered.", false);
          }).catch(function () {
            setStatus(status, "The form could not send. Email " + email + " directly.", true);
          });
          return;
        }

        var body = ["Name: " + name, "Email: " + from, phone ? "Phone: " + phone : "", "", message].filter(Boolean).join("\n");
        var href = "mailto:" + email + "?subject=" + encodeURIComponent("Outcast Baseball: " + topic) + "&body=" + encodeURIComponent(body);
        setStatus(status, "Your email app should open with this message ready to send. If nothing opens, email " + email + " directly.", false);
        window.location.href = href;
      });
    });
  }

  function setupDonate(cfg) {
    var slot = document.getElementById("donate-actions");
    if (!slot) return;

    var paypal = clean(cfg.paypalUrl);
    if (paypal.indexOf("https://") === 0) slot.appendChild(externalButton(paypal, "Donate with PayPal", "button"));

    var venmo = venmoUrl(clean(cfg.venmo));
    if (venmo) slot.appendChild(externalButton(venmo, "Venmo", "button button-ghost"));

    slot.hidden = slot.childElementCount === 0;
  }

  function renderHome() {
    var title = document.getElementById("next-event-title");
    var detail = document.getElementById("next-event-detail");
    var actions = document.getElementById("next-event-actions");
    var next = upcomingEvents(readEvents())[0];
    if (!next || !title || !detail || !actions) return;

    title.textContent = next.title;
    detail.textContent = eventSummary(next);
    actions.insertBefore(calendarLink(next, "Google Calendar", "button"), actions.firstChild);
    var apple = appleButton(next, "button button-on-dark");
    actions.insertBefore(apple, actions.children[1] || null);
  }

  function renderSchedule(cfg) {
    var events = readEvents();
    var upcoming = upcomingEvents(events);
    var past = events.filter(function (event) {
      return (event.endDate || event.date) < todayInZone();
    }).reverse();
    var calendarId = clean(cfg.googleCalendarId);
    var live = document.getElementById("live-calendar");
    var manual = document.getElementById("manual-schedule");
    var empty = document.getElementById("schedule-empty");
    var list = document.getElementById("event-list");
    var upcomingEmpty = document.getElementById("event-empty");
    var pastSection = document.getElementById("past-events");
    var pastList = document.getElementById("past-list");
    var downloadRow = document.getElementById("download-row");

    if (calendarId && live) {
      var google = document.getElementById("calendar-google");
      var subscribe = document.getElementById("calendar-subscribe");
      var frame = document.getElementById("calendar-frame");
      var encoded = encodeURIComponent(calendarId);
      if (google) google.href = "https://calendar.google.com/calendar/render?cid=" + encoded;
      if (subscribe) subscribe.href = "webcal://calendar.google.com/calendar/ical/" + encoded + "/public/basic.ics";
      if (frame) {
        frame.src = "https://calendar.google.com/calendar/embed?height=640&wkst=1&bgcolor=%23ffffff&ctz=America%2FNew_York&showTitle=0&showPrint=0&showCalendars=0&src=" + encoded;
      }
      live.hidden = false;
    }

    if (manual) manual.hidden = events.length === 0;
    if (empty) empty.hidden = Boolean(calendarId) || events.length > 0;

    if (list) {
      list.hidden = upcoming.length === 0;
      upcoming.forEach(function (event) {
        list.appendChild(renderEvent(event, false));
      });
    }
    if (upcomingEmpty) upcomingEmpty.hidden = upcoming.length > 0 || events.length === 0;

    if (pastSection && pastList && past.length) {
      past.forEach(function (event) {
        pastList.appendChild(renderEvent(event, true));
      });
      pastSection.hidden = false;
    }

    if (downloadRow && events.length) {
      downloadRow.hidden = false;
      var button = document.getElementById("download-ics");
      if (button) {
        button.addEventListener("click", function () {
          downloadFile("outcast-baseball.ics", buildIcs(events));
        });
      }
    }
  }

  function renderTeam() {
    var coaches = (Array.isArray(window.OUTCAST_COACHES) ? window.OUTCAST_COACHES : []).filter(function (coach) {
      return coach && clean(coach.name);
    });
    var rosters = (Array.isArray(window.OUTCAST_ROSTERS) ? window.OUTCAST_ROSTERS : []).filter(function (roster) {
      return roster && (clean(roster.team) || (roster.players || []).some(function (player) { return player && clean(player.name); }));
    });
    var coachList = document.getElementById("coach-list");
    var coachEmpty = document.getElementById("coach-empty");
    var rosterRoot = document.getElementById("roster-root");
    var rosterEmpty = document.getElementById("roster-empty");

    if (coachList && coaches.length) {
      coaches.forEach(function (coach) {
        var card = el("article", "person");
        card.appendChild(el("h3", "", coach.name));
        if (clean(coach.role)) card.appendChild(el("p", "role", coach.role));
        if (clean(coach.team)) card.appendChild(el("p", "event-meta", coach.team));
        if (clean(coach.note)) card.appendChild(el("p", "", coach.note));
        coachList.appendChild(card);
      });
      coachList.hidden = false;
      if (coachEmpty) coachEmpty.hidden = true;
    }

    if (rosterRoot && rosters.length) {
      rosters.forEach(function (roster) {
        var section = el("section", "roster");
        var heading = [clean(roster.team), clean(roster.season)].filter(Boolean).join(" · ") || "Team";
        section.appendChild(el("h3", "", heading));
        var players = (roster.players || []).filter(function (player) { return player && clean(player.name); });
        if (!players.length) {
          section.appendChild(el("p", "empty-panel", "Players for this team will be posted here."));
        } else {
          var list = el("ul", "player-list");
          players.forEach(function (player) {
            var item = el("li", "player");
            item.appendChild(el("span", "jersey", clean(player.number) || "–"));
            item.appendChild(el("span", "player-name", player.name));
            item.appendChild(el("span", "player-pos", clean(player.position)));
            list.appendChild(item);
          });
          section.appendChild(list);
        }
        rosterRoot.appendChild(section);
      });
      rosterRoot.hidden = false;
      if (rosterEmpty) rosterEmpty.hidden = true;
    }
  }

  function renderDocs() {
    var root = document.getElementById("doc-groups");
    var empty = document.getElementById("doc-empty");
    var docs = (Array.isArray(window.OUTCAST_DOCS) ? window.OUTCAST_DOCS : []).filter(function (doc) {
      return doc && isSafeFile(doc.file) && clean(doc.title);
    });
    if (!root || !empty) return;
    if (!docs.length) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    var groups = {};
    docs.forEach(function (doc) {
      var group = canonicalGroup(doc.group);
      if (!groups[group]) groups[group] = [];
      groups[group].push(doc);
    });

    GROUP_ORDER.forEach(function (group) {
      var items = groups[group];
      if (!items || !items.length) return;
      var section = el("section", "doc-group");
      section.appendChild(el("h2", "", group));
      var list = el("ul", "doc-list");
      items.forEach(function (doc) {
        var item = el("li", "");
        var link = el("a", "doc-link");
        var folder = clean(doc.folder) || "docs";
        if (folder.indexOf("..") !== -1 || folder.charAt(0) === "/" || folder.indexOf(":") !== -1) {
          folder = "docs";
        }
        link.href = folder.replace(/\/$/, "") + "/" + encodeURIComponent(doc.file);
        link.appendChild(el("span", "doc-title", doc.title));
        var ext = String(doc.file).split(".").pop() || "file";
        link.appendChild(el("span", "doc-ext", ext.toUpperCase()));
        item.appendChild(link);
        list.appendChild(item);
      });
      section.appendChild(list);
      root.appendChild(section);
    });
  }

  function renderGallery() {
    var grid = document.getElementById("photo-grid");
    var empty = document.getElementById("photo-empty");
    var dialog = document.getElementById("photo-dialog");
    var full = document.getElementById("photo-full");
    var caption = document.getElementById("photo-caption");
    var closeButton = document.getElementById("photo-close");
    var photos = (Array.isArray(window.OUTCAST_PHOTOS) ? window.OUTCAST_PHOTOS : []).filter(function (photo) {
      return photo && isSafeFile(photo.file);
    });
    if (!grid || !empty) return;

    if (dialog && closeButton) {
      closeButton.addEventListener("click", function () { dialog.close(); });
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
    }

    if (!photos.length) {
      empty.hidden = false;
      grid.hidden = true;
      return;
    }

    empty.hidden = true;
    grid.hidden = false;
    photos.forEach(function (photo) {
      var button = document.createElement("button");
      button.type = "button";
      var img = document.createElement("img");
      img.src = "images/gallery/" + encodeURIComponent(photo.file);
      img.alt = clean(photo.caption) || "Outcast Baseball photo";
      img.loading = "lazy";
      var cap = el("span", "photo-caption", clean(photo.caption) || photo.file);
      img.addEventListener("error", function () {
        button.classList.add("photo-missing");
        cap.textContent = "Could not load " + photo.file + ". Check the file name in js/photos.js.";
      });
      button.appendChild(img);
      button.appendChild(cap);
      button.addEventListener("click", function () {
        if (!dialog || !full || typeof dialog.showModal !== "function") return;
        full.src = img.src;
        full.alt = img.alt;
        if (caption) caption.textContent = clean(photo.caption);
        dialog.showModal();
      });
      grid.appendChild(button);
    });
  }

  function renderEvent(event) {
    var article = el("article", "event");
    var when = eventDateParts(event.date);
    var badge = el("div", "event-date");
    badge.appendChild(el("span", "event-mon", when.month));
    badge.appendChild(el("span", "event-day", when.day));
    if (when.showYear) badge.appendChild(el("span", "event-year", when.year));

    var body = el("div", "");
    body.appendChild(el("h3", "", event.title));
    body.appendChild(el("p", "event-meta", eventSummary(event)));
    if (event.location) {
      var place = el("p", "event-meta", "");
      place.appendChild(document.createTextNode(event.location + " "));
      var map = el("a", "", "Map");
      map.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(event.location);
      map.target = "_blank";
      map.rel = "noopener noreferrer";
      place.appendChild(map);
      body.appendChild(place);
    }
    if (event.notes) body.appendChild(el("p", "event-notes", event.notes));
    if (event.link && /^https:\/\//i.test(event.link)) {
      var more = el("a", "", "Event details");
      more.href = event.link;
      more.target = "_blank";
      more.rel = "noopener noreferrer";
      body.appendChild(more);
    }

    var actions = el("div", "event-actions no-print");
    actions.appendChild(calendarLink(event, "Google Calendar", "button button-small"));
    actions.appendChild(appleButton(event, "button button-small button-ghost"));
    body.appendChild(actions);
    article.appendChild(badge);
    article.appendChild(body);
    return article;
  }

  function calendarLink(event, label, className) {
    var link = el("a", className, label);
    link.href = googleUrl(event);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function appleButton(event, className) {
    var button = el("button", className, "Apple or Outlook");
    button.type = "button";
    button.addEventListener("click", function () {
      downloadFile(slug(event.title) + ".ics", buildIcs([event]));
    });
    return button;
  }

  function readEvents() {
    var source = Array.isArray(window.OUTCAST_EVENTS) ? window.OUTCAST_EVENTS : [];
    return source.filter(function (event) {
      return event && clean(event.title) && isDateStr(event.date);
    }).map(function (event) {
      return {
        title: clean(event.title),
        date: event.date,
        endDate: isDateStr(event.endDate) ? event.endDate : "",
        time: clean(event.time),
        location: clean(event.location),
        notes: clean(event.notes),
        link: clean(event.link)
      };
    }).sort(function (a, b) {
      return a.date.localeCompare(b.date) || a.title.localeCompare(b.title);
    });
  }

  function upcomingEvents(events) {
    var today = todayInZone();
    return events.filter(function (event) {
      return (event.endDate || event.date) >= today;
    });
  }

  function eventSummary(event) {
    var bits = [formatLong(event.date)];
    if (event.endDate && event.endDate !== event.date) bits[0] += " through " + formatLong(event.endDate);
    if (event.time) bits.push(event.time);
    if (event.location) bits.push(event.location);
    return bits.join(" · ");
  }

  function eventDateParts(dateStr) {
    var parts = dateStr.split("-").map(Number);
    var date = new Date(parts[0], parts[1] - 1, parts[2]);
    return {
      month: date.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
      day: String(date.getDate()),
      year: String(parts[0]),
      showYear: String(parts[0]) !== todayInZone().slice(0, 4)
    };
  }

  function formatLong(dateStr) {
    var parts = dateStr.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function googleUrl(event) {
    var params = new URLSearchParams({
      action: "TEMPLATE",
      text: event.title,
      dates: googleDates(event),
      details: event.notes || "Outcast Baseball",
      location: event.location || "Kettering, Ohio"
    });
    return "https://calendar.google.com/calendar/render?" + params.toString();
  }

  function googleDates(event) {
    var range = clockRange(event);
    if (!range) {
      var endSource = event.endDate || event.date;
      return event.date.replace(/-/g, "") + "/" + addDays(endSource, 1);
    }
    return utcStamp(range.start) + "/" + utcStamp(range.end);
  }

  function buildIcs(events) {
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Outcast Baseball//Schedule//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Outcast Baseball",
      "X-WR-TIMEZONE:America/New_York"
    ];
    var stamp = utcStamp(new Date());
    events.forEach(function (event, index) {
      lines.push("BEGIN:VEVENT");
      lines.push("UID:" + slug(event.date + "-" + event.title) + "-" + index + "@outcastbaseball.com");
      lines.push("DTSTAMP:" + stamp);
      var range = clockRange(event);
      if (!range) {
        var endSource = event.endDate || event.date;
        lines.push("DTSTART;VALUE=DATE:" + event.date.replace(/-/g, ""));
        lines.push("DTEND;VALUE=DATE:" + addDays(endSource, 1));
      } else {
        lines.push("DTSTART:" + utcStamp(range.start));
        lines.push("DTEND:" + utcStamp(range.end));
      }
      lines.push("SUMMARY:" + icsEscape(event.title));
      if (event.location) lines.push("LOCATION:" + icsEscape(event.location));
      lines.push("DESCRIPTION:" + icsEscape(event.notes || "Outcast Baseball"));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.map(foldLine).join("\r\n") + "\r\n";
  }

  function clockRange(event) {
    var parsed = parseTimeRange(event.time);
    if (!parsed) return null;
    var startParts = event.date.split("-").map(Number);
    var start = easternToUtc(startParts[0], startParts[1], startParts[2], parsed.start.hour, parsed.start.minute);
    var endClock = parsed.end;
    var endDate = event.endDate || event.date;
    var endParts = endDate.split("-").map(Number);
    var end = endClock
      ? easternToUtc(endParts[0], endParts[1], endParts[2], endClock.hour, endClock.minute)
      : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    if (end <= start) end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    return { start: start, end: end };
  }

  function parseTimeRange(value) {
    var text = clean(value);
    if (!text || /^tbd$/i.test(text)) return null;
    var parts = text.split(/\s*[–—-]\s*/);
    var start = parseClock(parts[0]);
    if (!start) return null;
    return { start: start, end: parts[1] ? parseClock(parts[1]) : null };
  }

  function parseClock(value) {
    var match = clean(value).match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i);
    if (!match) return null;
    var hour = Number(match[1]);
    var minute = Number(match[2] || 0);
    var suffix = match[3].toLowerCase();
    if (hour < 1 || hour > 12 || minute > 59) return null;
    if (suffix === "pm" && hour < 12) hour += 12;
    if (suffix === "am" && hour === 12) hour = 0;
    return { hour: hour, minute: minute };
  }

  function easternToUtc(year, month, day, hour, minute) {
    var utc = Date.UTC(year, month - 1, day, hour + 5, minute);
    var want = Date.UTC(year, month - 1, day, hour, minute);
    for (var i = 0; i < 4; i += 1) {
      var got = nyParts(new Date(utc));
      var gotNumbers = Date.UTC(got.year, got.month - 1, got.day, got.hour, got.minute);
      var delta = want - gotNumbers;
      if (delta === 0) break;
      utc += delta;
    }
    return new Date(utc);
  }

  function nyParts(date) {
    var bag = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: ZONE,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).formatToParts(date).forEach(function (part) {
      bag[part.type] = part.value;
    });
    var hour = Number(bag.hour);
    if (hour === 24) hour = 0;
    return {
      year: Number(bag.year),
      month: Number(bag.month),
      day: Number(bag.day),
      hour: hour,
      minute: Number(bag.minute)
    };
  }

  function todayInZone() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  function addDays(dateStr, days) {
    var parts = dateStr.split("-").map(Number);
    var next = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
    return next.toISOString().slice(0, 10).replace(/-/g, "");
  }

  function utcStamp(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function isDateStr(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    var parts = value.split("-").map(Number);
    var date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return date.getUTCFullYear() === parts[0] && date.getUTCMonth() === parts[1] - 1 && date.getUTCDate() === parts[2];
  }

  function isSafeFile(name) {
    return Boolean(clean(name)) && !/[\\/]/.test(name) && name.indexOf("..") === -1;
  }

  function canonicalGroup(value) {
    var wanted = clean(value).toLowerCase();
    for (var i = 0; i < GROUP_ORDER.length; i += 1) {
      if (GROUP_ORDER[i].toLowerCase() === wanted) return GROUP_ORDER[i];
    }
    return "Other";
  }

  function venmoUrl(value) {
    if (!value) return "";
    if (/^https:\/\//i.test(value)) return value;
    var handle = value.replace(/^@/, "");
    if (!/^[\w.-]+$/.test(handle)) return "";
    return "https://venmo.com/" + handle;
  }

  function externalButton(href, label, className) {
    var link = el("a", className, label);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function downloadFile(filename, content) {
    var blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function icsEscape(value) {
    return String(value).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }

  function foldLine(line) {
    if (line.length <= 73) return line;
    var out = line.slice(0, 73);
    var index = 73;
    while (index < line.length) {
      out += "\r\n " + line.slice(index, index + 72);
      index += 72;
    }
    return out;
  }

  function slug(value) {
    var text = String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return text.slice(0, 48) || "event";
  }

  function setStatus(node, message, isError) {
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("is-error", Boolean(isError));
  }

  function each(selector, fn) {
    document.querySelectorAll(selector).forEach(fn);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }

  function clean(value) {
    return String(value == null ? "" : value).trim();
  }
})();
