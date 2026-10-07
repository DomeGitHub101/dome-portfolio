import { writeFile } from "node:fs/promises"
const source = "https://github.com/users/DomeGitHub101/contributions"
const response = await fetch(source, {
  headers: { "User-Agent": "Dome-Portfolio", Accept: "text/html" },
  signal: AbortSignal.timeout(30000),
})
if (!response.ok) throw new Error("GitHub returned HTTP " + response.status)
const html = await response.text()
const attribute = (tag, name) => {
  const match = new RegExp(name + '="([^"]*)"').exec(tag)
  if (!match) throw new Error("Missing GitHub attribute: " + name)
  return match[1]
}
const heading = /<h2[^>]*id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/.exec(
  html,
)?.[1]
const reportedTotal = Number(heading?.match(/([\d,]+)\s+contributions?/)?.[1].replaceAll(",", ""))
if (!Number.isInteger(reportedTotal)) throw new Error("GitHub contribution total was not found")
const tooltips = new Map()
for (const match of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g)) {
  const target = /\bfor="([^"]+)"/.exec(match[1])?.[1]
  if (!target) continue
  const text = match[2].replace(/<[^>]*>/g, "").trim()
  const count = /^No contributions?\b/i.test(text)
    ? 0
    : Number(/^([\d,]+) contributions?\b/i.exec(text)?.[1].replaceAll(",", ""))
  if (Number.isInteger(count) && count >= 0) tooltips.set(target, count)
}
const days = []
for (const match of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
  const tag = match[0],
    date = attribute(tag, "data-date"),
    id = attribute(tag, "id"),
    level = Number(attribute(tag, "data-level"))
  const count = tooltips.get(id)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    count === undefined ||
    !Number.isInteger(level) ||
    level < 0 ||
    level > 4
  )
    throw new Error("Invalid GitHub contribution day: " + date)
  days.push({ date, count, level })
}
days.sort((a, b) => a.date.localeCompare(b.date))
if (days.length < 365 || days.length > 371 || new Set(days.map((d) => d.date)).size !== days.length)
  throw new Error("Incomplete GitHub contribution calendar")
for (let i = 1; i < days.length; i++)
  if (Date.parse(days[i].date) - Date.parse(days[i - 1].date) !== 86400000)
    throw new Error("Gap in GitHub contribution calendar")
const total = days.reduce((sum, day) => sum + day.count, 0)
if (total !== reportedTotal)
  throw new Error("Daily total " + total + " does not match GitHub total " + reportedTotal)
const snapshot = {
  username: "DomeGitHub101",
  source,
  fetchedAt: new Date().toISOString(),
  startDate: days[0].date,
  endDate: days.at(-1).date,
  total,
  days,
}
await writeFile(
  new URL("../src/data/github-contributions.json", import.meta.url),
  JSON.stringify(snapshot, null, 2) + "\n",
  "utf8",
)
console.log(
  "Verified " +
    total +
    " contributions across " +
    days.length +
    " days (" +
    snapshot.startDate +
    " to " +
    snapshot.endDate +
    ").",
)
