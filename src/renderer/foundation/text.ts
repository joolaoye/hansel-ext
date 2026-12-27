/** Outcomes are stored without a period, for the All Steps rows. Detail panels show a sentence. */
export function sentence(text: string) {
  return text.endsWith('.') ? text : text + '.'
}
