export function formatTimeTo12h(time: string): string {
  const [hhStr, mmStr] = time.split(":");
  let hh = Number.parseInt(hhStr, 10);
  const mm = mmStr ?? "00";
  const period = hh >= 12 ? "PM" : "AM";
  if (hh === 0) hh = 12;
  else if (hh > 12) hh -= 12;
  return `${hh}:${mm} ${period}`;
}
