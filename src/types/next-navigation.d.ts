// Custom type declarations for missing/broken Next.js types in this version.

declare module 'next/navigation' {
  export interface AppRouterInstance {
    push(href: string, options?: { scroll?: boolean }): void;
    replace(href: string, options?: { scroll?: boolean }): void;
    refresh(): void;
    back(): void;
    forward(): void;
    prefetch(href: string): void;
  }
  export function useRouter(): AppRouterInstance;
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
  export function useParams<T extends Record<string, string | string[]> = Record<string, string | string[]>>(): T;
  export class ReadonlyURLSearchParams extends URLSearchParams {}
}

declare module 'next/font/google' {
  export interface FontOptions {
    subsets?: string[];
    weight?: string | string[];
    style?: string | string[];
    display?: 'auto' | 'block' | 'swap' | 'fallback' | 'optional';
    variable?: string;
    preload?: boolean;
    fallback?: string[];
    adjustFontFallback?: boolean;
  }

  export interface NextFont {
    className: string;
    style: { fontFamily: string; fontWeight?: number; fontStyle?: string };
    variable: string;
  }

  export function Inter(options?: FontOptions): NextFont;
  export function JetBrains_Mono(options?: FontOptions): NextFont;
  export function Roboto(options?: FontOptions): NextFont;
  export function Outfit(options?: FontOptions): NextFont;
  export function Montserrat(options?: FontOptions): NextFont;
}
