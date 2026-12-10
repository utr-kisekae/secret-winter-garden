export function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function paragraphs(parent, lines) {
  parent.append(...lines.map((line) => {
    const dialogue = line.startsWith("「") && line.endsWith("」");
    return element("p", line, dialogue ? "dialogue" : "");
  }));
}

export function panel(title, className = "panel") {
  const section = element("section", "", className);
  section.append(element("h2", title));
  return section;
}

export function illustration({ file, alt, width, height }) {
  const figure = element("figure", "", "illustration");
  const image = element("img");
  image.alt = alt;
  image.width = width;
  image.height = height;
  image.decoding = "async";
  image.src = `./images/${file}`;
  figure.append(image);
  return figure;
}

export function button(label, handler, className = "") {
  const control = element("button", label, className);
  control.type = "button";
  control.addEventListener("click", handler);
  return control;
}

export function reveal(node, block = "nearest") {
  node.tabIndex = -1;
  node.focus({ preventScroll: true });
  node.scrollIntoView({ block });
}
