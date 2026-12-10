import { button, element, illustration, panel, paragraphs, reveal } from "../ui.js";

export const title = "魔法の衣装箪笥";

const marks = { rose: "薔薇", holly: "柊", snowflake: "雪の結晶" };
const solution = ["rose", "snowflake", "holly"];

function medallion(id) {
  const image = element("img", "", "medallion");
  image.alt = "";
  image.width = 256;
  image.height = 256;
  image.src = `./images/symbol-${id}.png`;
  return image;
}

export function render(scene, { state, update, go }) {
  const wardrobe = element("div", "", "illustrated scene-intro");
  const lines = element("div");
  paragraphs(lines, [
    "古い木製の箪笥には、三つの美しい印が刻まれています。",
    "「この印を正しい順番で押せば、扉が開くはずなのです」",
  ]);
  wardrobe.append(lines, illustration({
    file: "wardrobe.webp", width: 1200, height: 900,
    alt: "扉が閉じたアイボリーと金色の衣装箪笥。左下に薔薇、中央上に柊、右下に雪の結晶の丸い印がある。",
  }));
  const controls = panel("印を押す順番");
  const ordered = element("ol", "", "slots");
  ordered.setAttribute("aria-label", "押した順番");
  ordered.setAttribute("aria-live", "polite");
  const slots = solution.map(() => element("li"));
  ordered.append(...slots);
  controls.append(ordered);

  let sequence = state.wardrobeInput;
  let result = state.wardrobeResult;
  const choices = element("div", "", "actions wardrobe-marks");
  const markButtons = Object.entries(marks).map(([id, label]) => {
    const control = button("", () => {
      if (sequence.length >= slots.length || result === "correct") return;
      const next = [...sequence, id];
      if (!update({ wardrobeInput: next })) return;
      sequence = next;
      updateControls();
      if (sequence.length === slots.length) open.focus();
    }, "secondary wardrobe-mark");
    control.append(medallion(id), element("span", label));
    return control;
  });
  choices.append(...markButtons);
  controls.append(choices);

  const actions = element("div", "", "actions");
  const open = button("箪笥を開ける", () => {
    if (sequence.length !== slots.length || result !== null) return;
    const verdict = solution.every((id, index) => id === sequence[index]) ? "correct" : "incorrect";
    if (!update({ wardrobeResult: verdict })) return;
    result = verdict;
    updateControls();
    reveal(showResult());
  }, "primary");
  const retry = button("印を押し直す", () => {
    if (sequence.length === 0 || result === "correct") return;
    if (!update({ wardrobeInput: [], wardrobeResult: null })) return;
    sequence = [];
    result = null;
    outcome.replaceChildren();
    updateControls();
    markButtons[0].focus();
  }, "secondary");
  const back = button("妖精たちのところへ戻る", () => go(3), "secondary");
  actions.append(open, retry, back);
  const outcome = element("div");
  controls.append(actions, outcome);

  function updateControls() {
    const filled = sequence.length === slots.length;
    slots.forEach((slot, index) => {
      const id = sequence[index];
      const value = element("span", "", "slot-mark");
      if (id) value.append(medallion(id));
      value.append(element("span", id ? marks[id] : "未入力"));
      slot.replaceChildren(value);
    });
    markButtons.forEach((control) => { control.disabled = filled; });
    open.disabled = !filled || result !== null;
    retry.disabled = sequence.length === 0 || result === "correct";
  }

  function showResult() {
    const message = panel(result === "correct" ? "箪笥が開きました" : "箪笥は開きませんでした", "result");
    if (result === "incorrect") {
      paragraphs(message, [
        "ぷしゅん！",
        "箪笥が小さなくしゃみをして、金色の粉を吹き出しました。",
        "「あらあら、順番が違ったみたい。もう一度お願いできますか？」",
      ]);
    } else {
      paragraphs(message, [
        "三つの印が金色に輝き、箪笥の扉がゆっくりと開きました。",
        `「まあ、開いたわ！ ${state.userName}様、${state.partnerName}様、本当にありがとうございます！」`,
        "妖精たちは大喜びです。",
      ]);
      message.append(button("妖精たちのお礼を受け取る", () => go(5), "primary"));
    }
    outcome.replaceChildren(message);
    return message;
  }

  updateControls();
  if (result !== null) showResult();
  scene.append(wardrobe, controls);
}
