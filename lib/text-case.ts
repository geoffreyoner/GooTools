export function splitWords(input: string): string[] {
  return input
    .normalize("NFKC")
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export type CaseVariant = {
  id: string;
  label: string;
  value: string;
};

export function buildCaseVariants(input: string): CaseVariant[] {
  const words = splitWords(input);
  const lower = words.map((word) => word.toLowerCase());
  const sentence = input
    .toLowerCase()
    .replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (match) => match.toUpperCase());

  return [
    { id: "upper", label: "UPPERCASE", value: input.toUpperCase() },
    { id: "lower", label: "lowercase", value: input.toLowerCase() },
    {
      id: "title",
      label: "Title Case",
      value: words.map(capitalize).join(" "),
    },
    { id: "sentence", label: "Sentence case", value: sentence },
    {
      id: "camel",
      label: "camelCase",
      value: lower
        .map((word, index) => (index === 0 ? word : capitalize(word)))
        .join(""),
    },
    {
      id: "pascal",
      label: "PascalCase",
      value: lower.map(capitalize).join(""),
    },
    { id: "snake", label: "snake_case", value: lower.join("_") },
    { id: "kebab", label: "kebab-case", value: lower.join("-") },
    {
      id: "constant",
      label: "CONSTANT_CASE",
      value: lower.join("_").toUpperCase(),
    },
  ];
}
