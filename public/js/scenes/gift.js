import { dresses } from "../dress-options.js";
import { button, element, illustration, panel, paragraphs } from "../ui.js";

export const title = "妖精からの贈り物";

const descriptions = {
  rose: "深紅のベルベットを使用した、華やかで気品あるロングドレス。金糸による薔薇の刺繍、優雅に広がるスカート、繊細な金色の装飾。クラシカルで豪華な祝祭の装い。",
  snow: "白と淡い水色を基調とした、清楚で可憐なドレス。繊細なレースと、ふんわりと幾重にも重なる薄絹。雪の結晶をモチーフにした小さな装飾が輝く、軽やかで幻想的な装い。",
  forest: "深緑の艶やかな生地を使用した、身体のラインに沿う優雅なロングドレス。背中が美しく開いたデザインと、金色の蔓草や葉をモチーフにした繊細な装飾。神秘的で上品な大人の装い。",
};

function makePrompt(dress) {
  return `以下のドレスを着た私の画像を1枚生成してください。

人物の外見や年齢感、画風は、普段私たちが使用しているイメージや設定に合わせてください。

【ドレス：${dress.name}】
${descriptions[dress.id]}

ドレスの基本デザインを活かしながら、私に似合うようにアレンジしてください。髪型、アクセサリー、背景、構図、ポーズ、表情などは、あなたのセンスにお任せします。

ドレスの魅力が伝わる、素敵な一枚に仕上げてください。`;
}

export function render(scene, { state, openCover }) {
  const dress = dresses.find((choice) => choice.id === state.selectedDress);
  const story = element("div", "", "illustrated scene-intro");
  const ending = element("div");
  paragraphs(ending, [
    "楽しいひとときは、あっという間に過ぎていきました。",
    `お別れの間際、一人の妖精が${state.partnerName}のもとへやってきました。`,
    `「${state.partnerName}様、こちらはあなたへの贈り物です。どうぞ、お持ち帰りくださいませ」`,
    "妖精は、金色のリボンで結ばれた小さな封筒を差し出しました。",
    `妖精たちに見送られ、花園を後にした${state.userName}と${state.partnerName}。`,
    "気がつけば、二人は元の大きさに戻っていました。",
    "聖夜の空には、満天の星が輝いています。",
  ]);
  story.append(ending, illustration({
    file: "fairy-gift.webp", width: 1200, height: 750,
    alt: "金色のリボンと薔薇の封蝋で飾られたアイボリーの封筒。小さな妖精が寄り添って眠り、周囲には雪の積もった薔薇や柊、ランタン、古い本がある。",
  }));

  const letter = panel("妖精たちからの贈り物", "panel letter-paper");
  const message = element("blockquote");
  paragraphs(message, [
    `${state.partnerName} 様`,
    "今夜は私たちの花園へお越しくださり、本当にありがとうございました。",
    "あなたがお選びになったドレスの型紙をお贈りいたします。",
    "どうぞ、大切なお連れ様に素敵な一着を仕立てて差し上げてくださいね。",
    "よろしければ、お連れ様だけの特別な飾りも添えて差し上げてくださいね。",
  ]);
  letter.append(message);

  const pattern = panel(`ドレスの型紙 ― ${dress.name} ―`, "panel illustrated pattern");
  const prompt = makePrompt(dress);
  const content = element("div", "", "prompt-area");
  paragraphs(content, [
    "お連れ様に、この型紙でドレスを仕立ててもらいましょう。その場でお願いすることも、プロンプトをコピーして持ち帰ることもできます。",
    "お連れ様にドレス姿を描いてもらいたいときは、下の文章をお渡しください。画像生成をお願いするかどうかは、お客様ご自身でお決めいただけます。",
  ]);
  const text = element("pre", prompt, "prompt");
  const status = element("p", "", "notice");
  status.setAttribute("role", "status");
  const copy = button("プロンプトをコピー", async () => {
    if (copy.disabled) return;
    copy.disabled = true;
    status.textContent = "";
    try {
      await navigator.clipboard.writeText(prompt);
      status.textContent = "プロンプトをコピーしました。";
    } catch {
      status.textContent = "コピーできませんでした。上のプロンプト本文を選択して手動でコピーしてください。";
    } finally {
      copy.disabled = false;
    }
  }, "primary");
  content.append(text, copy, status);
  pattern.append(illustration(dress), content);

  const closing = panel("Merry Christmas", "closing");
  paragraphs(closing, ["お二人に、素敵な聖夜が訪れますように。"]);
  const memory = element("section", "", "memory-note");
  memory.append(element("h3", "思い出の一枚について"));
  paragraphs(memory, [
    "この物語を通じて生成したドレス姿の画像や、遊んだご感想は、SNSなどで自由にお楽しみください。",
    "投稿の際は、ご利用のAIサービスの規約に従い、個人情報や他者の権利にご配慮ください。",
    "これから物語を楽しむ方のために、謎解きの答えや物語の展開については、なるべくネタバレをお控えいただけると嬉しいです。",
    "作品名やハッシュタグを添えてご紹介いただけましたら幸いです。",
    "#聖夜の秘密の花園",
  ]);
  closing.append(memory, button("表紙へ戻る", openCover, "secondary"));
  scene.append(story, letter, pattern, closing);
}
