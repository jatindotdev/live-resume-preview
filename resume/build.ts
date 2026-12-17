// Writes the résumé page and the PDF from resume.json. Run it with `bun run resume`.
// `bun run resume --check` writes nothing and fails if the page or the PDF is out of date.
import { NodeCompiler } from "@myriaddreamin/typst-ts-node-compiler";
import resume from "./resume.json";

type Link = { label: string; url: string; short?: string; web?: boolean };
type Entry = {
  title: string;
  place?: string;
  with?: string;
  when?: string;
  where?: string;
  detail?: string;
  link?: Link;
  points?: string[];
};
type Section = { title: string; entries?: Entry[]; facts?: { label: string; text: string }[] };

const HERE = import.meta.dir;
const PAGE = `${HERE}/../cv.html`;
const PDF = `${HERE}/../files/jatin-resume.pdf`;
const START = "<!-- Written by resume/build.ts. Edit resume/resume.json. -->";
const END = "<!-- End of the written part. -->";

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const anchor = ({ url }: { url: string }, label: string) => `<a href="${escape(url)}">${label}</a>`;
const rich = (text: string) =>
  escape(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const slug = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

function entryHtml(entry: Entry) {
  const side = [entry.link ? anchor(entry.link, entry.link.label) : entry.when, entry.where]
    .filter(Boolean)
    .map((part) => `<span>${part}</span>`);
  const title = [entry.title, entry.place].filter(Boolean).map((part) => escape(part!)).join(", ");
  return [
    `    <article><p class="when">${side.join(" ")}</p><div><h3>${title}</h3>`,
    entry.with && `      <p class="with">${escape(entry.with)}</p>`,
    entry.detail && `      <p>${escape(entry.detail)}</p>`,
    entry.points && `      <ul>${entry.points.map((point) => `<li>${rich(point)}</li>`).join("\n      ")}</ul>`,
    "    </div></article>",
  ];
}

function sectionHtml(section: Section) {
  const id = slug(section.title);
  return [
    `  <section aria-labelledby="${id}"><h2 id="${id}">${escape(section.title)}</h2>`,
    ...(section.entries ?? []).flatMap(entryHtml),
    section.facts && "    <dl>",
    ...(section.facts ?? []).map(({ label, text }) => `      <div><dt>${escape(label)}</dt><dd>${rich(text)}</dd></div>`),
    section.facts && "    </dl>",
    "  </section>",
  ];
}

function pageHtml(page: string) {
  const [before, rest] = page.split(START);
  const after = rest?.split(END)[1];
  if (after === undefined) throw new Error("cv.html has lost the two comments that mark the written part.");
  const links = (resume.links as Link[]).filter((link) => link.web !== false);
  const lines = [
    `  <h1 class="wide" data-move="name">${escape(resume.name)}</h1>`,
    `  <p class="summary">${escape(resume.summary)}</p>`,
    `  <p class="contact">${links.map((link) => anchor(link, escape(link.short ?? link.label))).join(" ")}</p>`,
    ...(resume.sections as Section[]).flatMap(sectionHtml),
  ];
  return `${before}${START}\n${lines.filter(Boolean).join("\n")}\n  ${END}${after}`;
}

function pdfBytes() {
  const compiler = NodeCompiler.create({ workspace: HERE, fontArgs: [{ fontPaths: [`${HERE}/fonts`] }] });
  return Buffer.from(compiler.pdf({ mainFilePath: `${HERE}/resume.typ` }));
}

const pageNow = await Bun.file(PAGE).text();
const pageNext = pageHtml(pageNow);
const pdfNext = pdfBytes();
const pages = pdfNext.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0;
if (pages > 1) console.warn(`The PDF is ${pages} pages. Trim resume.json to fit one.`);

if (process.argv.includes("--check")) {
  const stale = [
    pageNext !== pageNow && "cv.html",
    !pdfNext.equals(Buffer.from(await Bun.file(PDF).arrayBuffer())) && "files/jatin-resume.pdf",
  ].filter(Boolean);
  if (stale.length) {
    console.error(`Out of date: ${stale.join(", ")}. Run bun run resume`);
    process.exit(1);
  }
  console.log("The page and the PDF match resume.json.");
} else {
  await Bun.write(PAGE, pageNext);
  await Bun.write(PDF, pdfNext);
  console.log("Wrote cv.html and files/jatin-resume.pdf");
}
