// The résumé PDF. The words come from resume.json. This file is only the look.
#let data = json("resume.json")

#set document(title: data.name + ": résumé", author: data.name, date: none)
#set page(paper: "a4", margin: (x: 1.35cm, top: 1.25cm, bottom: 1cm))
#set text(font: "XCharter", size: 10pt, lang: "en", hyphenate: false)
#set par(leading: 0.54em, spacing: 0.54em)
#set list(indent: 0.55em, body-indent: 0.5em, spacing: 0.54em, marker: text(size: 8pt)[•])

// **bold** and [words](https://link) are the only marks used in resume.json.
#let rich(words) = {
  let link-mark = regex("\[([^\]]+)\]\(([^)]+)\)")
  let linked(part) = {
    let at = 0
    for found in part.matches(link-mark) {
      part.slice(at, found.start)
      link(found.captures.at(1), found.captures.at(0))
      at = found.end
    }
    part.slice(at)
  }
  for (i, part) in words.split("**").enumerate() {
    if calc.odd(i) { strong(linked(part)) } else { linked(part) }
  }
}

#let under(url, label) = link(url, underline(offset: 2pt, stroke: 0.5pt, label))

#let section(title) = {
  v(0.55em)
  block(sticky: true, below: 0.6em, width: 100%, stroke: (bottom: 0.5pt), inset: (bottom: 0.32em), text(size: 11.5pt, smallcaps(title)))
}

#let entry(item) = block(inset: (left: 0.8em), above: 0.78em, below: 0.78em, breakable: false, {
  strong(item.title)
  if "with" in item [ | #emph(item.with)]
  h(1fr)
  if "link" in item { under(item.link.url, item.link.label) } else { emph(item.when) }
  if "place" in item or "detail" in item or "where" in item {
    linebreak()
    item.at("place", default: item.at("detail", default: ""))
    h(1fr)
    item.at("where", default: "")
  }
  if "points" in item {
    v(0.05em)
    list(..item.points.map(rich))
  }
})

#align(center, {
  text(size: 22pt, weight: "bold", smallcaps(data.name))
  v(-0.35em)
  data.links.map(item => under(item.url, item.label)).join([ | ])
  linebreak()
  v(0.1em)
  emph(data.summary)
})

#for part in data.sections {
  section(part.title)
  for item in part.at("entries", default: ()) { entry(item) }
  if "facts" in part {
    block(inset: (left: 0.8em), part.facts.map(fact => [*#fact.label*: #rich(fact.text)]).join(linebreak()))
  }
}
