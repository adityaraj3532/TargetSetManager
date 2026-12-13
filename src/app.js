let db = hosted ? {tasks:[],notes:{},goals:{}} : JSON.parse(localStorage.getItem("targetset")) || {
  notes: {},
  goals: {},
  tasks: deviceOnly ? [] : samples.map(([name, start, end, category], i) => ({
    name,
    start,
    end,
    category,
    date: key(day),
    sample: true,
    done: i < 2,
  })),
};
db.schedules ??= {};
function scheduleAt(date) {
  const start = Object.keys(db.schedules)
    .filter((d) => d <= date)
    .sort()
    .pop();
  return db.schedules[start];
}
function save() {
  if(hosted){
    dirty=true;status("Saving…");clearTimeout(timer);timer=setTimeout(flush,250);return
  }
  try{localStorage.setItem("targetset", JSON.stringify(db))}
  catch{$("saved").textContent="Save failed";alert("Storage unavailable. Download a backup before closing.") }
}
// The original shared checkbox did not record which day was checked.
for (const task of db.tasks) {
  task.completedDates ??= task.done ? [task.date] : [];
  delete task.done;
}
if(!hosted)save();
const dueDate = task => task.endDate || task.date;
function render() {
  const date = key(day),
    today = key(new Date()),
    daily = mode === "planner";
  const tasks = db.tasks.filter((t) => t.date <= date && date <= dueDate(t));
  $("title").textContent = {
    planner: "Daily planner",
    upcoming: "Upcoming",
    search: "Search tasks",
  }[mode];
  $("dateLabel").textContent = fmt(day, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  for (const id of ["planner", "upcoming", "search"])
    $(id).classList.toggle("active", id === mode);
  $("calendar").hidden = !daily;
  $("query").hidden = mode !== "search";
  $("month").textContent = fmt(day, { month: "long", year: "numeric" });
  $("week").replaceChildren();
  for (let i = 0; i < 7; i++) {
    const d = shift(day, i - ((day.getDay() + 6) % 7)),
      btn = document.createElement("button");
    btn.className =
      "day " +
      (key(d) === date ? "selected" : key(d) === today ? "today" : "");
    btn.innerHTML =
      fmt(d, { weekday: "short" }) + "<b>" + d.getDate() + "</b>";
    btn.onclick = () => {
      day = d;
      render();
    };
    $("week").append(btn);
  }
  const done = tasks.filter((t) => t.completedDates.includes(date)).length,
    schedule = scheduleAt(date),
    goal = db.goals[date] || schedule?.values[day.getDay()] || tasks.length;
  $("repeatLabel").textContent = db.goals[date]
    ? "One-day target"
    : schedule?.mode === "daily"
      ? "Every day"
      : schedule?.values[day.getDay()]
        ? "Weekly schedule"
        : "Based on tasks";
  const pct = goal ? Math.min(100, Math.round((done / goal) * 100)) : 0;
  $("percent").textContent = pct + "%";
  $("ring").style.setProperty("--value", pct + "%");
  $("count").textContent = done + " / " + goal;
  $("notes").value = db.notes[date] || "";
  $("listTitle").textContent = daily
    ? date === today
      ? "Today’s tasks"
      : "Day’s tasks"
    : mode === "search"
      ? "Results"
      : "Future tasks";
  $("tasks").replaceChildren();
  const reference = mode === "upcoming" ? key(shift(new Date(), 1)) : date;
  // Each summary row controls only the date printed beside its time.
  const occurrence = t => reference < t.date ? t.date :
    reference > dueDate(t) ? dueDate(t) : reference;
  const list = db.tasks
    .filter((t) =>
      daily
        ? t.date <= date && date <= dueDate(t)
        : mode === "upcoming"
          ? dueDate(t) > today
          : t.name.toLowerCase().includes($("query").value.toLowerCase()),
    )
    .filter(
      (t) =>
        !$("filter").selectedIndex ||
        t.completedDates.includes(occurrence(t)) === ($("filter").selectedIndex === 2),
    )
    .sort((a, b) => (occurrence(a) + a.start).localeCompare(occurrence(b) + b.start));
  for (const t of list) {
    const on = occurrence(t);
    const checked = t.completedDates.includes(on);
    const el = document.createElement("div");
    el.className = "line box task" + (checked ? " done" : "");
    el.innerHTML =
      '<button class="check" aria-label="Toggle completion">' +
      (checked ? icon("check") : "") +
      '</button><button class="text"><strong></strong><span class="time">' +
      icon("clock") +
      (daily ? "" : on + " · ") +
      time(t.start) +
      " – " +
      (t.end <= t.start ? "next day " : "") +
      time(t.end) +
      '</span></button><span class="tag ' +
      t.category +
      '">' +
      t.category +
      '</span><button aria-label="Edit task">•••</button>';
    el.querySelector("strong").textContent = t.name;
    el.firstChild.setAttribute("aria-pressed", checked);
    el.firstChild.onclick = () => {
      if (checked) t.completedDates = t.completedDates.filter(d => d !== on);
      else t.completedDates.push(on);
      save();
      render();
    };
    el.children[1].onclick = el.lastChild.onclick = () => edit(t);
    $("tasks").append(el);
  }
  if (!list.length)
    $("tasks").innerHTML = '<p class="box">No tasks here yet.</p>';
  $("clear").hidden = !list.some((t) => t.sample);
}
function openForm(title, html, submit, remove) {
  $("modalTitle").textContent = title;
  $("fields").innerHTML = html;
  $("remove").hidden = !remove;
  $("remove").onclick = () => {
    if (confirm("Delete this task?")) {
      remove();
      finish();
    }
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (submit(new FormData(e.target)) !== false) finish();
  };
  $("modal").showModal();
}
function finish() {
  save();
  $("modal").close();
  render();
}
function edit(t) {
  openForm(
    t ? "Edit task" : "Add task",
    '<label>Task<input name="name" required pattern=".*\\S.*" maxlength="160"></label><div class="line dates"><label>Start date<input name="date" type="date" required max="9999-12-31"></label><label>End date (optional)<input type="date" name="endDate" max="9999-12-31"></label></div><small>Each date has its own checkbox and counts toward that day’s target.</small><div class="line"><label>Start<input name="start" type="time" required></label><label>End<input name="end" type="time" required></label></div><label>Category<select name="category"><option>Work</option><option>Personal</option><option>Study</option><option>Health</option></select></label><label>Preparation notes<textarea name="plan"></textarea></label>',
    (data) => {
      const values = Object.fromEntries(data);
      if (dueDate(values) === values.date && values.end <= values.start) {
        alert("Choose an end time after the start time.");
        return false;
      }
      if (t) Object.assign(t, values, { sample: false });
      else db.tasks.push({ ...values, completedDates: [] });
      if (!t || key(day) < values.date || key(day) > dueDate(values)) day = new Date(values.date + "T12:00");
      mode = "planner";
      $("filter").selectedIndex = 0;
    },
    t ? () => db.tasks.splice(db.tasks.indexOf(t), 1) : null,
  );
  for (const input of $("fields").querySelectorAll("[name]"))
    input.value =
      (t || {
        date: key(mode === "upcoming" ? shift(new Date(), 1) : day),
        start: "09:00",
        end: "10:00",
        category: "Work",
      })[input.name] || "";
  const {date, endDate} = $("form").elements;
  date.oninput = () => { endDate.min = date.value; };
  date.oninput();
}
$("editGoal").onclick = () => {
  const date = key(day);
  const schedule = scheduleAt(date);
  const override = db.goals[date];
  const current = override || schedule?.values[day.getDay()] || "";
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const limits = 'type="number" min="1" max="999" placeholder="Auto"';
  openForm(
    "Daily target",
    `
    <p>${fmt(day, { dateStyle: "full" })}</p>
    <label>Apply to<select name="scope" id="scope">
      <option value="once">This date only</option>
      <option value="daily">Every day</option>
      <option value="weekly">Custom weekdays</option>
    </select></label>
    <label id="single">Number of tasks<input name="goal" ${limits} value="${Number(current)||""}"></label>
    <div id="weekdayGoals">${[1, 2, 3, 4, 5, 6, 0]
      .map(
        (i) =>
          `<label>${names[i]}<input name="day${i}" ${limits} value="${Number(schedule?.values[i]) || ""}"></label>`,
      )
      .join("")}</div>
    <p id="hint"></p>`,
    (data) => {
      const mode = data.get("scope");
      const count = Number(data.get("goal"));
      if (mode === "once") {
        if (count) db.goals[date] = count;
        else delete db.goals[date];
        return;
      }
      const values = names.map((_, i) =>
        mode === "daily" ? count : Number(data.get("day" + i)),
      );
      db.schedules[date] = {
        mode: values.some(Boolean) ? mode : "auto",
        values,
      };
      delete db.goals[date];
    },
  );
  const scope = $("scope");
  scope.value = override
    ? "once"
    : schedule?.mode === "weekly"
      ? "weekly"
      : schedule?.mode === "daily"
        ? "daily"
        : "once";
  scope.onchange = () => {
    const weekly = scope.value === "weekly";
    $("single").hidden = weekly;
    $("single").querySelector("input").disabled = weekly;
    $("weekdayGoals").hidden = !weekly;
    $("weekdayGoals")
      .querySelectorAll("input")
      .forEach((input) => (input.disabled = !weekly));
    $("hint").textContent =
      scope.value === "once"
        ? "Leave blank to use your repeating target or scheduled task count."
        : "Starts on this date and replaces its one-day target. Later overrides and schedules stay in place. Blank targets follow the number of scheduled tasks.";
  };
  scope.onchange();
};
$("notes").oninput = (e) => {
  db.notes[key(day)] = e.target.value;
  save();
};
$("closeModal").onclick = () => $("modal").close();
$("add").onclick = () => edit();
$("clear").onclick = () => {
  if (confirm("Remove all sample tasks?")) {
    db.tasks = db.tasks.filter((t) => !t.sample);
    save();
    render();
  }
};
for (const id of ["planner", "upcoming", "search"])
  $(id).onclick = () => {
    mode = id;
    if (id !== "planner") day = new Date();
    $("filter").selectedIndex = 0;
    render();
    if (id === "search") $("query").focus();
  };
$("filter").onchange = $("query").oninput = render;
$("today").onclick = () => {
  day = new Date();
  render();
};
for (const [id, n] of [
  ["prev", -7],
  ["next", 7],
])
  $(id).onclick = () => {
    day = shift(day, n);
    render();
  };
if(hosted)start();else render();
