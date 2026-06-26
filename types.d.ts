declare module "uuid" {
  export function v4(): string;
  export { v4 as default };
}

declare module "pdfkit" {
  import { Writable } from "stream";
  interface PDFDocumentOptions {
    size?: string | number[];
    margin?: number;
  }
  class PDFDocument extends Writable {
    constructor(options?: PDFDocumentOptions);
    fontSize(size: number): this;
    text(text: string, x?: number, y?: number, options?: any): this;
    moveDown(step?: number): this;
    on(event: "data", listener: (chunk: Buffer) => void): this;
    on(event: "end", listener: () => void): this;
    on(event: "error", listener: (err: Error) => void): this;
    end(): void;
  }
  export default PDFDocument;
}
