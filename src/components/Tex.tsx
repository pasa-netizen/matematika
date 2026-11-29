import katex from 'katex';

interface Props {
  t: string;
  blok?: boolean;
  class?: string;
}

/** Vykreslí LaTeX pomocí KaTeX (na serveru i v prohlížeči). */
export default function Tex({ t, blok = false, class: cls }: Props) {
  const html = katex.renderToString(t, { displayMode: blok, throwOnError: false, strict: false });
  const Tag = blok ? 'div' : 'span';
  return <Tag class={cls} dangerouslySetInnerHTML={{ __html: html }} />;
}
