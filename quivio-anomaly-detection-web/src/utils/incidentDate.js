import { parse, addDays, isValid, format } from "date-fns";


// For sorting (returns a Date)
export const getNextDayDate = (range) => {
  try {
    const end = parse(range?.split(" - ")?.[1]?.trim(), "dd/MM/yyyy", new Date());
    return isValid(end) ? addDays(end, 1) : null;
  } catch {
    return null;
  }
};

// For display (returns a formatted string)
export const getNextDayLabel = (range) => {
  const date = getNextDayDate(range);
  return date ? format(date, "MMM d, yyyy") : "Invalid date";
};