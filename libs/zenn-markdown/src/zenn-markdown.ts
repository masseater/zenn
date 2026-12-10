import markdown from "@textlint/textlint-plugin-markdown";
import type { TextlintPluginOptions } from "@textlint/types";
import { Array as Arr, Option, String as Str, pipe } from "effect";

/** @hime5 zenn-markdown.container-fence */
const CONTAINER_FENCE = ":::";
/** @hime5 zenn-markdown.line-break */
const LINE_BREAK = "\n";
/** @hime5 zenn-markdown.blank-space */
const BLANK = " ";
/** @hime5 zenn-markdown.image-open */
const IMAGE_OPEN = "![";
/** @hime5 zenn-markdown.size-prefix */
const SIZE_PREFIX = " =";
/** @hime5 zenn-markdown.inclusive-index-offset */
const NEXT = 1;
/** @hime5 zenn-markdown.start-index */
const START = 0;

type MarkdownProcessor = InstanceType<typeof markdown.Processor>;
type Processing = ReturnType<MarkdownProcessor["processor"]>;

const spaces = (text: string): string => Str.repeat(text.length)(BLANK);

const isDigit = (character: string): boolean => character >= "0" && character <= "9";

const isWhitespace = (character: string): boolean => Str.isEmpty(Str.trim(character));

const charAt = (line: string, index: number): string =>
  Option.getOrElse(Str.charAt(index)(line), () => "");

const indexOfFrom = (line: string, target: string, from: number): Option.Option<number> =>
  pipe(
    Str.slice(from)(line),
    Str.indexOf(target),
    Option.map((offset) => from + offset),
  );

const skipWhile = (
  line: string,
  from: number,
  predicate: (character: string) => boolean,
): number => {
  let cursor = from;
  while (cursor < line.length && predicate(charAt(line, cursor))) {
    cursor += NEXT;
  }
  return cursor;
};

const sizeEnd = (line: string, sizeStart: number): Option.Option<number> => {
  const afterWidth = skipWhile(line, sizeStart + SIZE_PREFIX.length, isDigit);
  if (charAt(line, afterWidth) !== "x") {
    return Option.none();
  }
  const afterHeight = skipWhile(line, afterWidth + NEXT, isDigit);
  if (charAt(line, afterHeight) !== ")") {
    return Option.none();
  }
  return Option.some(afterHeight - NEXT);
};

const sizeRangeAfter = (
  line: string,
  openIndex: number,
): Option.Option<readonly [number, number]> =>
  pipe(
    indexOfFrom(line, "]", openIndex + IMAGE_OPEN.length),
    Option.filter((closeBracket) => charAt(line, closeBracket + NEXT) === "("),
    Option.flatMap((closeBracket) => {
      const urlStart = closeBracket + IMAGE_OPEN.length;
      const sizeStart = skipWhile(
        line,
        urlStart,
        (character) => !isWhitespace(character) && character !== ")",
      );
      if (sizeStart === urlStart || !Str.startsWith(SIZE_PREFIX)(Str.slice(sizeStart)(line))) {
        return Option.none();
      }
      return Option.map(sizeEnd(line, sizeStart), (end): readonly [number, number] => [
        sizeStart,
        end,
      ]);
    }),
  );

const nextSize = (
  line: string,
  from: number,
): Option.Option<readonly [readonly number[], number]> =>
  pipe(
    indexOfFrom(line, IMAGE_OPEN, from),
    Option.map((openIndex) =>
      pipe(
        sizeRangeAfter(line, openIndex),
        Option.match({
          onNone: (): readonly [readonly number[], number] => [[], openIndex + IMAGE_OPEN.length],
          onSome: ([start, end]): readonly [readonly number[], number] => [
            Arr.range(start, end),
            end + NEXT,
          ],
        }),
      ),
    ),
  );

const sizeIndices = (line: string): readonly number[] =>
  Arr.flatten(Arr.unfold(START, (cursor) => nextSize(line, cursor)));

const withoutImageSizes = (line: string): string => {
  const blankAt = sizeIndices(line);
  return pipe(
    Str.split("")(line),
    Arr.map((character, index) => {
      if (Arr.contains(blankAt, index)) {
        return BLANK;
      }
      return character;
    }),
    Arr.join(""),
  );
};

const blankedLine = (line: string): string => {
  if (Str.startsWith(CONTAINER_FENCE)(line)) {
    return spaces(line);
  }
  return withoutImageSizes(line);
};

const blanked = (text: string): string =>
  pipe(text, Str.split(LINE_BREAK), Arr.map(blankedLine), Arr.join(LINE_BREAK));

class ZennMarkdownProcessor {
  private readonly markdown: MarkdownProcessor;

  public constructor(options?: TextlintPluginOptions) {
    this.markdown = new markdown.Processor(options);
  }

  public availableExtensions(): string[] {
    return this.markdown.availableExtensions();
  }

  public processor(extension: string): Processing {
    const { preProcess, postProcess } = this.markdown.processor(extension);
    return {
      preProcess: (text, filePath) => preProcess(blanked(text), filePath),
      postProcess,
    };
  }
}

/** @hime5 zenn-markdown.plugin */
export const zennMarkdown = { Processor: ZennMarkdownProcessor };
