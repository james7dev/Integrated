export const stringFormatter = (input?: string | string[]): string => {
  if (!input) return "N/A";

  const formatWord = (str: string) =>
    str
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  if (Array.isArray(input)) {
    return input.map(formatWord).join(", ");
  }

  return formatWord(input);
};
