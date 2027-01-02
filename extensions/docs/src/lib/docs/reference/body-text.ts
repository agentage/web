/** True for a content type that a page or a terminal can show. */
export const isText = (type = ''): boolean => /json|^text\/|xml|javascript/.test(type);

/** The value of a JSON text, or undefined when it is not JSON. */
export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};
