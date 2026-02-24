import { format, isToday, isThisYear } from "date-fns";

export function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);

  if (isToday(date)) {
    // Today — show time only: "2:34 PM"
    return format(date, "h:mm a");
  }

  if (isThisYear(date)) {
    // This year — show date + time: "Feb 15, 2:34 PM"
    return format(date, "MMM d, h:mm a");
  }

  // Older — show date + year + time: "Feb 15 2024, 2:34 PM"
  return format(date, "MMM d yyyy, h:mm a");
}

export function formatConversationTime(timestamp: number): string {
  const date = new Date(timestamp);

  if (isToday(date)) {
    return format(date, "h:mm a");
  }

  if (isThisYear(date)) {
    return format(date, "MMM d");
  }

  return format(date, "MM/dd/yy");
}
