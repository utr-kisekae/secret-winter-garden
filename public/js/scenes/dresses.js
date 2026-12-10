import { dresses } from "../dress-options.js";
import { button, element, illustration, panel, paragraphs, reveal } from "../ui.js";

export const title = "祝祭のドレス";

export function render(scene, { state, update, go }) {
  paragraphs(scene, [
    "「お礼に、ぜひ私たちのクリスマスパーティーにご参加くださいませ！」",
    "妖精たちは、箪笥から美しい祝祭の衣装を取り出しました。",
    `「${state.partnerName}様、${state.userName}様には、どのドレスがお似合いになると思われますか？ どうぞ、一着お選びください」`,
  ]);

  const form = element("form");
  const group = element("fieldset", "", "dress-options");
  group.append(element("legend", "ドレスを一着選ぶ"));
  const cards = element("div", "", "choices dress-grid");
  let selected = state.selectedDress;
  let confirmed = state.dressConfirmed;

  for (const dress of dresses) {
    const card = element("div", "", "choice-card dress");
    const label = element("label", "", "dress-label");
    const input = element("input");
    input.type = "radio";
    input.name = "dress";
    input.value = dress.id;
    input.checked = selected === dress.id;
    label.append(input, element("span", dress.name));
    const link = element("a", "画像をダウンロード", "download");
    link.href = `./images/${dress.downloadFile}`;
    link.download = `${dress.name}.png`;
    link.setAttribute("aria-label", `${dress.name}の画像をダウンロード`);
    card.append(label, illustration(dress));
    paragraphs(card, dress.description);
    card.append(link);
    cards.append(card);
    card.addEventListener("click", (event) => {
      if (!input.disabled && !event.target.closest("a, label, input")) input.click();
    });
    input.addEventListener("change", () => {
      if (confirmed || !input.checked || selected === dress.id) return;
      if (!update({ selectedDress: dress.id })) return;
      selected = dress.id;
      submit.disabled = false;
    });
  }

  function showConfirmation() {
    const { name } = dresses.find((dress) => dress.id === selected);
    const message = panel("選んだドレス", "result");
    paragraphs(message, [
      "「まあ、素敵な一着をお選びになりましたね！」",
      `妖精たちは${state.userName}に「${name}」のドレスを、${state.partnerName}にも美しい祝祭の衣装を用意してくれました。`,
      "「さあ、お二人とも。パーティーへ参りましょう！」",
    ]);
    message.append(button("パーティーへ進む", () => go(6), "primary"));
    scene.append(message);
    group.querySelectorAll("input").forEach((input) => { input.disabled = true; });
    submit.remove();
    return message;
  }

  const submit = element("button", "このドレスを選ぶ", "primary");
  submit.type = "submit";
  submit.disabled = selected === null;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (confirmed || selected === null || !update({ dressConfirmed: true })) return;
    confirmed = true;
    reveal(showConfirmation(), "start");
  });
  group.append(cards);
  form.append(group, submit);
  scene.append(form);
  if (confirmed) showConfirmation();
}
