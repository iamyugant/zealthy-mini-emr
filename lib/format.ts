export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(typeof value === "string" ? new Date(value) : value);
}

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    typeof value === "string" ? new Date(`${value}T12:00:00`) : value,
  );
}

export function titleCase(value: string) {
  return value.replace(/(^|_)(\w)/g, (_, space, letter) =>
    `${space ? " " : ""}${letter.toUpperCase()}`,
  );
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
