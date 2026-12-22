// The parts of page-flip (StPageFlip) that EventKeepsake.astro uses. The package
// ships no type declarations.
declare module 'page-flip/dist/js/page-flip.module.js' {
  export class PageFlip {
    constructor(root: HTMLElement, settings: Record<string, unknown>);
    loadFromHTML(pages: NodeListOf<HTMLElement> | HTMLElement[]): void;
    on(event: 'flip' | 'changeOrientation', callback: () => void): this;
    flipNext(): void;
    flipPrev(): void;
    turnToPage(index: number): void;
    getCurrentPageIndex(): number;
    getOrientation(): 'portrait' | 'landscape';
  }
}
