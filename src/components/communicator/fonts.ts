// Communicator fonts, declared from code so their URLs follow the base path:
// the live site serves them from /communicator/fonts/, branch previews from
// /preview/<branch>/communicator/fonts/. (A url() in globals.css can't.)
const FACES: [family: string, file: string, weight: number][] = [
  // Unbounded: the Season 33 "Prove It." campaign headline face (SIL Open Font License).
  ['Unbounded', 'Unbounded-400', 400],
  ['Unbounded', 'Unbounded-600', 600],
  ['Unbounded', 'Unbounded-700', 700],
  ['Poppins', 'Poppins-Regular', 400],
  ['Poppins', 'Poppins-Medium', 500],
  ['Poppins', 'Poppins-SemiBold', 600],
  ['Avenir', 'Avenir-Book-01', 400],
  ['Avenir', 'Avenir-Medium-09', 500],
  ['Avenir', 'Avenir-Black-03', 900],
]

export function fontFaceCss(basePath: string): string {
  return FACES.map(
    ([family, file, weight]) =>
      `@font-face{font-family:'${family}';src:url('${basePath}/communicator/fonts/${file}.woff2') format('woff2');font-weight:${weight};font-style:normal;font-display:swap}`,
  ).join('\n')
}
