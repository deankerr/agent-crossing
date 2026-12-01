import * as Arr from "effect/Array";
import * as Str from "effect/String";

const hisses = /(?:s|sh|ch|x|z|o)$/u;
const consonantY = /[^aeiou]y$/u;

const ending = (word: string) => {
  if (consonantY.test(word)) {
    return `${Str.slice(0, -1)(word)}ies`;
  }

  return hisses.test(word) ? `${word}es` : `${word}s`;
};

/** A verb as he, she or it does it: "shake" to "shakes". */
export const does = ending;

/** A noun for more than one: "berry" to "berries". */
export const plural = ending;

/** A noun with "a" or "an". */
export const a = (noun: string) =>
  `${/^[aeiou]/iu.test(noun) ? "an" : "a"} ${noun}`;

const numbers = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];

/** A count in words up to ten, and in digits after. */
export const count = (howMany: number) => numbers[howMany] ?? `${howMany}`;

/** "a, b and c". */
export const list = (parts: readonly string[]) =>
  parts.length < 2
    ? Arr.join(parts, "")
    : `${Arr.join(Arr.dropRight(parts, 1), ", ")} and ${parts.at(-1) ?? ""}`;

/** Words as a sentence: a capital letter and a full stop. */
export const sentence = (words: readonly string[]) => {
  const text = Arr.join(
    Arr.filter(words, (word) => word !== ""),
    " "
  );

  return `${Str.toUpperCase(Str.slice(0, 1)(text))}${Str.slice(1)(text)}.`;
};
