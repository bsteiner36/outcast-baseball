# Outcast Baseball1

Select baseball in Kettering, Ohio. Different by choice. United by the game.

This is a simple website. There is no build step. Open the files, change the words, save, and upload. It is meant for GitHub Pages at **outcastbaseball.com**.

Website questions: **webadmin@outcastbaseball.com**

## What is on the site

| Page | File | What to edit |
| --- | --- | --- |
| Home | `index.html` | Welcome text |
| Team | `team.html` and `js/roster.js` | Coaches and players |
| Schedule | `js/events.js` | Games and events |
| Photos | `js/photos.js` and `images/gallery` | Pictures |
| Registration | `js/documents.js` and `docs` | PDFs and flyers |
| Links | `links.html` | Partner websites |
| Donate | `donate.html` and `js/config.js` | PayPal / Venmo / sponsor notes |
| Contact | `js/config.js` | Email, phone, Facebook |

The black, orange, and teal look, the logo, the rosters, and the photos came from the public Outcast Baseball Organization Facebook page (Kettering, OH).

## How to change the site

You only need a web browser and a way to save files (GitHub.com is enough).

1. Open the file in the table above.
2. Change the words between the quotes.
3. Keep the commas and curly braces `{ }`.
4. Save.
5. If you use GitHub, commit the file. The live site updates in a minute or two.

**Do not edit `js/main.js` unless someone technical is helping.** That file runs the calendar, forms, and lists.

## Add a registration PDF

1. Name the file simply, such as `2027-spring-registration.pdf`.
2. Put it in the `docs` folder.
3. Open `js/documents.js`.
4. Copy one example block and change the file name and title.

The file name in `js/documents.js` must match the uploaded file exactly, including capital letters.

## Add a photo

1. Use a `.jpg` or `.png`. iPhone `.HEIC` photos will not show.
2. Put the file in `images/gallery`.
3. Open `js/photos.js` and add the file name plus a short caption.
4. Ask a parent before posting a new picture of a player.
5. Email webadmin@outcastbaseball.com to take a photo down.

## Add a game to the schedule

Open `js/events.js` and copy a block like this:

```
{
  title: "Saturday game",
  date: "2027-04-18",
  time: "10:00 AM",
  location: "State Farm Park, Kettering, Ohio",
  notes: "Bring water and a black Outcast hat."
},
```

Use `year-month-day` for the date, such as `2027-04-18`.

Each event on the schedule page has buttons for **Google Calendar** and **Apple or Outlook**. Families can add one game at a time with no extra setup.

## Sync a live calendar (optional)

This is the best option once someone can keep a Google Calendar.

1. Create a Google Calendar named Outcast Baseball.
2. Under calendar settings, make it public, or use a share link that can see event details.
3. Copy the Calendar ID. It looks like an email address.
4. Paste it into `googleCalendarId` in `js/config.js`.

The schedule page will then show the live calendar. Families can subscribe once, and new games appear on their phones.

Until that ID is added, the list in `js/events.js` is what people see.

## Contact and donate settings

Open `js/config.js` to change:

- Website email (keep this as webadmin@outcastbaseball.com unless that address changes)
- Team email
- Phone
- Address and home field
- Facebook and Instagram links
- PayPal URL or Venmo username
- Optional Formspree form URL, if you want the contact form to send without opening an email app

## Put the site on GitHub Pages

1. In the GitHub repository, open **Settings → Pages**.
2. Set Source to **Deploy from a branch**.
3. Choose the `main` branch and the `/ (root)` folder, then save.
4. For the custom domain, type `outcastbaseball.com` and save. This repo already has a `CNAME` file for that.
5. At your domain registrar, point the domain at GitHub Pages:

   - `A` records for `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`
   - `CNAME` for `www` to `bsteiner36.github.io`

6. Turn on **Enforce HTTPS** after GitHub shows the certificate.

You can also preview on `https://bsteiner36.github.io/outcast-baseball/` before the custom domain is live.

## Preview on your computer

Double-click `index.html`, or in Terminal:

```
python3 -m http.server
```

Then open http://127.0.0.1:8000

## Colors

The official look is **black**, **orange**, and **teal**, from the Ohio-outline logo. Team colors live at the top of `css/styles.css`.

## Privacy

Do not post player phone numbers, addresses, birthdays, schools, or medical information. Coach phones on the Team page came from public tryout flyers. Remove them if a coach asks.

## Why Facebook itself was not loaded automatically

Facebook often blocks automated tools, so the page timed out. A PDF print of the public Facebook page was used instead. That PDF should stay off the live website (it is a large file and is listed in `.gitignore`).
