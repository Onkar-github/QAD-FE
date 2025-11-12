export function formatDateRange(dateRange) {
  if (!dateRange || typeof dateRange !== "string") return "Not Found";

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", 
                      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const [day, month, year] = dateStr.split('/');
    if (!day || !month || !year) return "";
    const monthName = monthNames[parseInt(month, 10) - 1];
    return `${monthName} ${parseInt(day, 10)}, ${year}`;
  };

  const [start, end] = dateRange.split(' - ');
  if (!start) return "";

  return end ? `${formatDate(start)} - ${formatDate(end)}` : formatDate(start);
}
