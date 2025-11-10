/**
 * @Dev Takes a phrase (PasCal, camelCase) to return the slug
 * in kebab-case
 * @param label
 * @returns
 */
export const generateSlug = (label: string) => {
  if (!label) {
    throw Error("Label for slug is required!");
  }

  // finds places where a lowercase (or digit) is followed by an uppercase.
  // '$1-$2' inserts a hyphen between them.
  return (
    label
      // Replace space and under score
      .replace(/[\s_+]/g, "-")
      // Insert hypen between a lowercase/digit and upercase
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      // Insert hyphen between consecutive upercase letters followed by lowercase letter
      .replace(/([A-Z]+)([A-Z][a-z0-9]+)/g, "$1-$2")
      .toLowerCase()
  );
};
