import { nameError, namePasteError } from "../state.js";
import { element, illustration, panel, paragraphs } from "../ui.js";

export const title = "聖夜の招待状";

export function render(scene, { go }) {
  paragraphs(scene, [
    "クリスマスを間近に控えたある日、あなたのもとに一通の手紙が届きました。",
    "深緑の封筒には、金色の文字と、柊の葉をかたどった封蝋。",
    "そっと封を開けると、こんな招待状が入っていました。",
  ]);

  const invitation = element("section", "", "illustrated invitation");
  const letter = element("blockquote", "", "letter-paper invitation-letter");
  letter.append(element("h2", "聖夜の特別なひとときへ"));
  paragraphs(letter, [
    "街はずれの古いお屋敷にて、\nささやかな祝祭を催します。",
    "どうぞ、大切なお連れ様とご一緒に\nお越しくださいませ。",
    "お二人にお会いできることを\n楽しみにしております。",
  ]);
  invitation.append(illustration({
    file: "invitation.webp", width: 1200, height: 675,
    alt: "金色の植物模様のある深緑の封筒と、アイボリーの招待状。柊の葉や赤い封蝋が添えられている。",
  }), letter);

  const reply = panel("招待状へのお返事");
  const guidance = element("p", "愛称でもご参加いただけます。お名前は30文字以内で入力してください。");
  guidance.id = "name-guidance";
  const form = element("form", "", "name-form");
  const fields = ["あなたのお名前", "お連れ様のお名前"].map((label, index) => {
    const field = element("label", label);
    const input = element("input");
    input.type = "text";
    input.name = index === 0 ? "userName" : "partnerName";
    input.autocomplete = "off";
    input.required = true;
    input.setAttribute("aria-describedby", guidance.id);
    input.addEventListener("input", () => input.setCustomValidity(""));
    input.addEventListener("paste", (event) => {
      // Single-line inputs can strip newlines before the input event fires.
      const pasted = event.clipboardData?.getData("text/plain");
      if (!pasted) return;
      const error = namePasteError(input.value, input.selectionStart, input.selectionEnd, pasted);
      if (!error) return;
      event.preventDefault();
      input.setCustomValidity(error);
      input.reportValidity();
    });
    field.append(input);
    form.append(field);
    return input;
  });
  const submit = element("button", "招待を受ける", "primary");
  submit.type = "submit";
  form.append(submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    for (const field of fields) {
      const error = nameError(field.value);
      if (error) {
        field.setCustomValidity(error);
        field.reportValidity();
        return;
      }
    }
    const [userName, partnerName] = fields.map((field) => field.value.trim());
    go(2, { userName, partnerName });
  });

  reply.append(guidance, form);
  scene.append(invitation, reply);
}
