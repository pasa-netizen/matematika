import Tex from './Tex';

/** Text, ve kterém je matematika mezi znaky $…$ (používá se ve slovních úlohách). */
export default function TextSMat({ text }: { text: string }) {
  const casti = text.split('$');
  return (
    <>
      {casti.map((c, i) => (i % 2 === 1 ? <Tex key={i} t={c} /> : <span key={i}>{c}</span>))}
    </>
  );
}
