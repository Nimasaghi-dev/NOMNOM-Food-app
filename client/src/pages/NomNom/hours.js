// NOMNOM's delivery hours. `days` uses Date#getDay numbering (0 = Sunday).
export const HOURS = [
  { days: [1, 2, 3, 4], label: "Mon – Thu", open: "11:00", close: "22:00" },
  { days: [5, 6], label: "Fri & Sat", open: "11:00", close: "23:30" },
  { days: [0], label: "Sunday", open: "12:00", close: "22:00" },
];

const minutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const hoursFor = (day) => HOURS.find((slot) => slot.days.includes(day));

/** Whether the kitchens deliver right now, with a short line to show. */
export const openStatus = (now = new Date()) => {
  const today = hoursFor(now.getDay());
  const current = now.getHours() * 60 + now.getMinutes();

  if (current < minutes(today.open)) {
    return { isOpen: false, text: `Opens today at ${today.open}` };
  }
  if (current < minutes(today.close)) {
    return { isOpen: true, text: `Open now · until ${today.close}` };
  }
  const tomorrow = hoursFor((now.getDay() + 1) % 7);
  return { isOpen: false, text: `Back tomorrow at ${tomorrow.open}` };
};
