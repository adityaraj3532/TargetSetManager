const $ = (id) => document.getElementById(id);
const paths = {
  target: "M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12L22 2M18 2v4h4",
  calendar: "M3 5h18v16H3ZM7 3v4M17 3v4M3 10h18M8 15h1M14 15h1",
  list: "M10 6h11M10 12h11M10 18h11M3 5l2 2 2-3M3 11l2 2 2-3M3 17l2 2 2-3",
  search: "M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6",
  plus: "M5 12h14M12 5v14",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  clock: "M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 2",
  edit: "M4 16L17 3l4 4-13 13-5 1ZM14 6l4 4",
  note: "M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8M8 12h4",
  check: "M5 12l5 5L20 6",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>';
document
  .querySelectorAll("i")
  .forEach((i) => (i.outerHTML = icon(i.dataset.i)));
const key = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const shift = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const fmt = (d, options) => d.toLocaleDateString("en-US", options);
const time = (t) =>
  new Date("2000-01-01T" + t).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
let day = new Date(),
  mode = "planner";
const samples = [
  ["Morning workout", "07:00", "07:45", "Health"],
  ["Review project brief", "09:00", "09:30", "Work"],
  ["Design landing page", "10:00", "11:30", "Work"],
  ["Read 20 pages", "13:00", "13:30", "Personal"],
  ["Practice JavaScript", "15:00", "16:00", "Study"],
  ["Plan tomorrow", "19:00", "19:15", "Personal"],
];
