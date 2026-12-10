import { button, element, illustration, panel, paragraphs, reveal } from "../ui.js";

export const title = "妖精たちの困り事";

const fairies = [
  {
    id: "baker", name: "お菓子を焼く妖精", file: "fairy-baker.webp",
    alt: "薔薇飾りの帽子と桃色の衣装を着た妖精が、焼き菓子の並ぶ台の前で微笑んでいる。台には薔薇の飾りを載せたお菓子がある。",
    talkLabel: "お菓子の妖精に話しかける",
    intro: "焼きたてのお菓子から、甘い香りが漂っています。",
    hint: "「確か、薔薇の印から始めるんだったわ。焼き菓子にも薔薇の飾りをつけたから、よく覚えているの」",
  },
  {
    id: "decorator", name: "飾り付けをする妖精", file: "fairy-decorator.webp",
    alt: "淡い水色の衣装を着た銀色の髪の妖精が、枝に星形の飾りを結びつけている。傍らの籠や衣装には雪の結晶の模様が見える。",
    talkLabel: "飾り付けの妖精に話しかける",
    intro: "花園の木々に、金色の飾りをつけています。",
    hint: "「雪の結晶の印は、柊の印より先だったはずよ」",
  },
  {
    id: "wrapper", name: "贈り物を包む妖精", file: "fairy-wrapper.webp",
    alt: "深緑の衣装と柊の髪飾りをつけた妖精が、柊の葉と赤い実の柄の包み紙に深紅のリボンを結んでいる。",
    talkLabel: "贈り物の妖精に話しかける",
    intro: "色とりどりのリボンを結んでいます。",
    hint: "「最後は柊の印だったわ。ほら、この包み紙にも描いてあるでしょう？」",
  },
];

export function render(scene, { state, update, go }) {
  paragraphs(scene, [
    "花園のあちらこちらで、小さな妖精たちがクリスマスの準備をしています。",
    `${state.userName}と${state.partnerName}に気づいた一人の妖精が、慌てた様子で駆け寄ってきました。`,
    "「まあ、お客様！ ようこそおいでくださいました。実は、少し困ったことが起きているのです」",
    "祝祭の衣装が入った魔法の箪笥。",
    "その開け方を、すっかり忘れてしまったのだそうです。",
    "「よろしければ、力を貸していただけませんか？」",
  ]);
  const question = panel("妖精たちに聞く");
  paragraphs(question, ["準備をしている妖精たちが、何か知っているかもしれません。"]);
  const list = element("div", "", "choices");
  let found = state.fairyHints;

  for (const fairy of fairies) {
    const card = element("section", "", "choice-card fairy-card");
    const heading = element("h3", fairy.name);
    card.append(heading, illustration({ ...fairy, width: 960, height: 720 }), element("p", fairy.intro, "fairy-description"));
    function displayHint() {
      const hint = element("p", fairy.hint, "dialogue fairy-hint");
      card.append(hint);
      return hint;
    }
    if (found.includes(fairy.id)) {
      displayHint();
    } else {
      const talk = button(fairy.talkLabel, () => {
        if (found.includes(fairy.id)) return;
        const next = [...found, fairy.id];
        if (!update({ fairyHints: next })) return;
        found = next;
        talk.remove();
        reveal(displayHint());
      });
      card.append(talk);
    }
    list.append(card);
  }
  question.append(list, button("衣装箪笥を調べる", () => go(4), "primary"));
  scene.append(question);
}
