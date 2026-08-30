export function defaultReminders(dueDate) {
  const due = new Date(dueDate);
  const make = (days, type) => {
    const d = new Date(due);
    d.setDate(d.getDate() + days);
    return { type, scheduledFor: d, status: "pending" };
  };

  return [
    make(-7, "7_days_before"),
    make(-1, "1_day_before"),
    make(0, "due_today"),
    make(1, "1_day_overdue"),
    make(7, "7_days_overdue")
  ];
}
