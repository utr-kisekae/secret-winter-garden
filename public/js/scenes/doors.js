import { button, element, illustration, panel, paragraphs, reveal } from "../ui.js";

export const title = "鈴の音に誘われて";

const doors = [
  {
    title: "鉄の門",
    file: "iron-gate.webp",
    alt: "雪をかぶった蔓草が絡む鉄の門。左右の石柱にランタンが灯り、奥にお屋敷が見える。",
    openLabel: "鉄の門を開く",
    intro: ["蔓草の絡まる鉄の門が、鈴の音のする方へと続いています。"],
    result: [
      "門の向こうには、雪化粧をした美しい庭が広がっていました。",
      "小径を進むと、石壁に小さな木戸が見えてきます。",
    ],
  },
  {
    title: "石壁の木戸",
    file: "stone-door.webp",
    alt: "金色の細い額縁に囲まれた、雪の積もった石壁の木戸。傍らにランタンが灯り、蔓草が壁を覆っている。",
    openLabel: "木戸を開く",
    intro: ["古びた木戸の隙間から、温かな金色の光が漏れています。"],
    result: [
      "木戸をくぐった二人は、思わず足を止めました。",
      "どうやら、身体が小さくなってしまったようです。",
    ],
  },
  {
    title: "木の根元の扉",
    file: "root-door.webp",
    alt: "大きな木の根元にある小さな丸みを帯びた木の扉。雪と大きな柊の葉、赤い実に囲まれている。",
    openLabel: "木の根元の扉を開く",
    intro: [
      "大きな樹の根元に、可愛らしい扉がありました。",
      "今の二人には、ちょうどよい大きさです。",
      "鈴の音は、この向こうから聞こえてきます。",
    ],
    result: [
      "扉を開いた途端、きらきらとした光が二人を包みました。",
      "そこには、冬だというのに色とりどりの花が咲き誇る、不思議な花園が広がっていました。",
    ],
  },
];

export function render(scene, { state, update, go }) {
  paragraphs(scene, [
    "クリスマス・イブの夕暮れ。",
    `${state.userName}と${state.partnerName}は、招待状を頼りに街はずれのお屋敷へやってきました。`,
    "けれど、出迎えの姿はありません。",
    "耳を澄ますと、庭の奥から、ちりん、ちりん、と小さな鈴の音が聞こえてきます。",
  ]);

  let opened = state.openedDoors;
  const chapters = element("div", "", "door-list");
  scene.append(chapters);

  function addResult(index) {
    const door = doors[index];
    const result = element("div", "", "door-result");
    result.setAttribute("role", "group");
    result.setAttribute("aria-label", `${door.title}を開いた結果`);
    paragraphs(result, door.result);
    if (index === doors.length - 1) {
      result.append(illustration({
        file: "garden.webp", width: 1280, height: 720,
        alt: "雪の中に薔薇や色とりどりの花が咲き、大きな花々の間に小径やランタン、東屋がある花園。",
      }), button("花園へ進む", () => go(3), "primary"));
    }
    chapters.append(result);
    return result;
  }

  function addDoor(index) {
    const door = doors[index];
    const section = panel(door.title, "panel illustrated door-card");
    const description = element("div", "", "door-description");
    paragraphs(description, door.intro);
    section.append(illustration({ file: door.file, alt: door.alt, width: 960, height: 720 }), description);
    chapters.append(section);

    if (index < opened) {
      addResult(index);
      return;
    }

    const open = button(door.openLabel, () => {
      if (index !== opened || !update({ openedDoors: opened + 1 })) return;
      opened += 1;
      open.remove();
      const result = addResult(index);
      if (opened < doors.length) addDoor(opened);
      reveal(result, "start");
    }, "primary");
    description.append(open);
  }

  for (let index = 0; index < Math.min(opened + 1, doors.length); index += 1) addDoor(index);
}
