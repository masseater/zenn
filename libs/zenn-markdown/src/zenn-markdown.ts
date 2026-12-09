import markdown from "@textlint/textlint-plugin-markdown";
import type { TextlintPluginOptions } from "@textlint/types";
import { Array as Arr, Option, String as Str, pipe } from "effect";

/** @hime5 zenn-markdown.container-fence */
const CONTAINER_FENCE = ":::";
/** @hime5 zenn-markdown.line-break */
const LINE_BREAK = "\n";
/** @hime5 zenn-markdown.blank-space */
const BLANK = " ";
/** @hime5 zenn-markdown.image-size-pattern */
const IMAGE_SIZE = /(?<=!\[[^\]]*\]\(\S+) =\d*x\d*(?=\))/gu;
/** @hime5 zenn-markdown.inclusive-index-offset */
const NEXT = 1;

type MarkdownProcessor = InstanceType<typeof markdown.Processor>;
type Processing = ReturnType<MarkdownProcessor["processor"]>;

const spaces = (text: string): string => Str.repeat(text.length)(BLANK);

const sizeIndices = (line: string): readonly number[] =>
  pipe(
    Arr.fromIterable(Str.matchAll(IMAGE_SIZE)(line)),
    Arr.flatMap((found) =>
      pipe(
        Option.fromUndefinedOr(found.index),
        Option.map((start) =>
          pipe(
            Arr.head(found),
            Option.map((size) => Arr.range(start, start + size.length - NEXT)),
            Option.getOrElse((): readonly number[] => []),
          ),
        ),
        Option.getOrElse((): readonly number[] => []),
      ),
    ),
  );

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
