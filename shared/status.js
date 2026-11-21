export const PROJECT_STATUSES = [
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

export function statusLabel(value) {
  return PROJECT_STATUSES.find((status) => status.value === value)?.label || "In Progress";
}
