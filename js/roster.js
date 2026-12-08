/* OUTCAST BASEBALL — coaches and players
   Posted from the public 2026/2027 roster graphics.
   Do not add phone numbers, addresses, birthdays, schools, or medical info here.
   Coach phones for registration are on the Team page in team.html.

   HOW TO ADD A COACH
   Copy the example into OUTCAST_COACHES, then change the words.

   {
     name: "Coach Name",
     role: "Head Coach",
     team: "12U",
     note: "Optional short note."
   },

   HOW TO ADD OR CHANGE A PLAYER
   Find the right team in OUTCAST_ROSTERS. Add one line per player.

   { number: "7", name: "Player Name", position: "" },
*/

window.OUTCAST_COACHES = [
  {
    name: "Ross Owens",
    role: "Head Coach",
    team: "9U",
    note: "Fall 2026 / Spring 2027"
  },
  {
    name: "Jeremy McCoart",
    role: "Head Coach",
    team: "11U",
    note: "Fall 2026 / Spring 2027"
  },
  {
    name: "Andrew Goss",
    role: "Head Coach",
    team: "13U",
    note: "Select baseball, Fall 2026 / Spring 2027"
  },
  {
    name: "Zack Walters",
    role: "Head Coach",
    team: "15U",
    note: "Fall 2026 / Spring 2027"
  },
  {
    name: "Brehon Perry",
    role: "Strength & Conditioning Coordinator",
    team: "Outcast Baseball & Fastpitch",
    note: "Collegiate baseball player, military veteran, and professional bodybuilder leading player training."
  }
];

window.OUTCAST_ROSTERS = [
  {
    team: "9U",
    season: "2026 / 2027",
    players: [
      { number: "6", name: "Trent Edmondson", position: "" },
      { number: "4", name: "Chris Owens", position: "" },
      { number: "2", name: "Dominic Carmona", position: "" },
      { number: "44", name: "Ethan DiSalvo", position: "" },
      { number: "23", name: "Carson Hoerner", position: "" },
      { number: "1", name: "James Weitz", position: "" },
      { number: "7", name: "Gage Willis", position: "" },
      { number: "9", name: "Harrison Hauck", position: "" },
      { number: "87", name: "Lucas Tipton", position: "" },
      { number: "17", name: "Silas Withrow", position: "" },
      { number: "10", name: "Nate Frick", position: "" },
      { number: "8", name: "Xandyr Merriman", position: "" },
      { number: "3", name: "Zaydyn Merriman", position: "" }
    ]
  },
  {
    team: "11U",
    season: "2026 / 2027",
    players: [
      { number: "43", name: "Ike Chastain", position: "" },
      { number: "23", name: "Gunnar Dennis", position: "" },
      { number: "1", name: "Viniciao De Castro", position: "" },
      { number: "3", name: "Brock Breitenstein", position: "" },
      { number: "5", name: "Cooper McCoart", position: "" },
      { number: "10", name: "Qayin Merriman", position: "" },
      { number: "24", name: "Wyatt Tabor", position: "" },
      { number: "11", name: "Connor Spencer", position: "" },
      { number: "42", name: "Achilles Burrell", position: "" },
      { number: "99", name: "Graysen Tryon", position: "" },
      { number: "2", name: "Oaklyn Steiner", position: "" },
      { number: "22", name: "Alexander Masters", position: "" },
      { number: "13", name: "Logan Crowley", position: "" },
      { number: "0", name: "Cory Broughton", position: "" }
    ]
  },
  {
    team: "13U",
    season: "2026 / 2027",
    players: []
  },
  {
    team: "15U",
    season: "2026 / 2027",
    players: [
      { number: "22", name: "Rhett Owens", position: "" },
      { number: "21", name: "Titus Bingaman", position: "" },
      { number: "1", name: "Calvin Walters", position: "" },
      { number: "00", name: "Fletcher Barhorst", position: "" },
      { number: "3", name: "Camden McCreary", position: "" },
      { number: "13", name: "Thomas Minnish", position: "" },
      { number: "9", name: "Corbin Holbrook", position: "" },
      { number: "23", name: "Hunter Bond", position: "" },
      { number: "16", name: "Max Wenger", position: "" },
      { number: "26", name: "Axel Hellickson", position: "" },
      { number: "5", name: "Conrad Keim", position: "" },
      { number: "10", name: "Hunter Tobias", position: "" },
      { number: "99", name: "Julius Jerdon", position: "" },
      { number: "2", name: "Jackson Hooser", position: "" },
      { number: "39", name: "Anthony Rizo", position: "" }
    ]
  }
];
