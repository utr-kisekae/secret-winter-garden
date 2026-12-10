import { button, element, illustration, panel, paragraphs } from "../ui.js";

export const title = "妖精たちのクリスマス";

export function render(scene, { state, go }) {
  const party = element("div", "", "party-intro");
  const story = element("div");
  paragraphs(story, [
    "花園に夜が訪れ、小さなランタンに灯がともりました。妖精たちが飾り付けたクリスマスツリーには金色の星が輝き、焼きたてのお菓子が並んでいます。どこからか、楽しげな音楽と、聞き覚えのある鈴の音が響いてきました。",
    `妖精たちは、${state.userName}と${state.partnerName}のために特別な席を用意してくれていました。`,
    "「今夜はお二人とも、私たちの大切なお客様です。どうぞごゆっくりお楽しみくださいませ」",
  ]);
  party.append(story, illustration({
    file: "party.webp", width: 1440, height: 901,
    alt: "薔薇と柊の楕円形の額縁に囲まれた祝祭会場。星の輝くクリスマスツリー、贈り物、薔薇のお菓子や雪の結晶形の焼き菓子、茶器が並び、妖精たちが舞っている。",
  }));

  const menu = panel("聖夜のおもてなし");
  const list = element("dl", "", "menu-list");
  for (const [name, description] of [
    ["星屑のクッキー", "星の形をした焼き菓子。ひと口かじると、きらきらの砂糖がこぼれます。"],
    ["冬林檎のタルト", "甘い林檎をたっぷり使った小さなタルト。シナモンの香りが漂います。"],
    ["雪花のミルクティー", "雪の結晶をかたどった砂糖菓子を浮かべた、温かなミルクティー。"],
  ]) {
    const item = element("div");
    item.append(element("dt", name), element("dd", description));
    list.append(item);
  }
  menu.append(list);

  const goodbye = element("div", "", "farewell");
  paragraphs(goodbye, ["自由に会話を楽しみ、お寛ぎください。", "お別れの時間は、お二人でお決めください。"]);
  goodbye.append(button("そろそろお別れの時間", () => go(7), "primary"));
  scene.append(party, menu, goodbye);
}
