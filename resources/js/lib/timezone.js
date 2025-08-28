import { DateTime } from "luxon";

export const toTZ = (iso, tz) =>
    DateTime.fromISO(iso, { zone: "utc" }).setZone(tz);
export const nowIn = (tz) => DateTime.now().setZone(tz);
export const fmt = (dt, fmt = "dd LLL yyyy, HH:mm") => dt.toFormat(fmt);
export const isoLocal = (date, time, tz) => {
    const [h, m] = time.split(":").map(Number);
    const d = DateTime.fromISO(date, { zone: tz }).set({
        hour: h,
        minute: m,
        second: 0,
        millisecond: 0,
    });
    return d.toUTC().toISO();
};