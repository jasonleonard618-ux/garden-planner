/**
 * The ONE brand setting (audit 5.9). Every sheet, bid form and exported file reads its name from here; the
 * site's frames move over to it in M8 (design kit). "Hortara" is a placeholder until the final name is chosen
 * and cleared, so change it here only, never in a sheet or component.
 */
export const BRAND = {
  name: "Hortara",
  product: "Garden planner",
  setLabel: "Planning set",
} as const;
