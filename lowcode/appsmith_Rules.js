// Appsmith low-code implementation (Practice #12 / Assignment #06), app "Smart Campus Checker LC",
// workspace batya.appsmith.com, free plan. Copied from the Appsmith JS Object "Rules" (screenshot in the report).
// This is the version that was tested (common suite C1-C9). Bookings are fictional and hard-coded (simulated data).
export default {
  now: 540, // fixed demo clock 09:00 (simulated time)
  bookings: [
    { title: "Data Structures Lecture", start: "09:00", end: "10:00", s: 540,  e: 600 },
    { title: "Faculty Meeting",         start: "13:00", end: "14:00", s: 780,  e: 840 },
    { title: "Study Group",             start: "17:00", end: "18:00", s: 1020, e: 1080 }
  ],
  toMin(t) {
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(t || "").trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  },
  check(startText, durText, blocked) {
    const s = this.toMin(startText);
    const d = Number(durText);
    if (s === null) return { available: false, reason: "invalid_input", msg: "Enter a start time as HH:MM (24-hour), e.g. 11:30." };
    if (durText === "" || durText === null || !Number.isInteger(d)) return { available: false, reason: "invalid_input", msg: "Enter the duration as whole minutes." };
    if (s <= this.now) return { available: false, reason: "past_start", msg: "The start time must be after NOW = 09:00." };
    if (d <= 0 || d > 120) return { available: false, reason: "invalid_duration", msg: "The duration must be between 1 and 120 minutes." };
    if (blocked) return { available: false, reason: "blocked", msg: "Room A-101 is blocked." };
    const e = s + d;
    const hit = this.bookings.find(b => s < b.e && b.s < e);
    if (hit) return { available: false, reason: "overlap", msg: "Overlaps " + hit.title + " (" + hit.start + "-" + hit.end + ")." };
    return { available: true, reason: "ok", msg: "Room A-101 is available." };
  }
}

// Widget bindings:
//   BookingsTable.tableData : {{Rules.bookings.map(b => ({Booking: b.title, Start: b.start, End: b.end}))}}
//   CheckBtn.onClick        : {{storeValue('result', Rules.check(StartInput.text, DurationInput.text, BlockedSwitch.isSwitchedOn))}}
//   ResultText.text         : {{appsmith.store.result ? (appsmith.store.result.available ? "✅ Available: " : "❌ Not available (" + appsmith.store.result.reason + "): ") + appsmith.store.result.msg : "Enter values and press Check."}}
