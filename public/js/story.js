import { clearState, initialState, loadState, loadView, saveState, saveView } from "./state.js";
import { button, element } from "./ui.js";

const loadScene = [
  () => import("./scenes/invitation.js"),
  () => import("./scenes/doors.js"),
  () => import("./scenes/fairies.js"),
  () => import("./scenes/wardrobe.js"),
  () => import("./scenes/dresses.js"),
  () => import("./scenes/party.js"),
  () => import("./scenes/gift.js"),
];

const main = document.querySelector("#story");
const notice = document.querySelector("#storage-message");
const resetFooter = document.querySelector(".site-footer");
const loaded = loadState();
const savedView = loadView();
let state = loaded.state;
let showingCover = Boolean(loaded.message) || savedView === "cover"
  || (state.currentScene === 1 && savedView !== "story");
let activeView;
notice.textContent = loaded.message;

async function render(focusTitle = false) {
  const view = {};
  activeView = view;
  const cover = showingCover;
  if (cover) resetFooter.remove();
  else if (!resetFooter.isConnected) main.after(resetFooter);
  main.replaceChildren(element("p", "読み込んでいます…", "notice"));

  function update(patch) {
    if (activeView !== view) return false;
    state = { ...state, ...patch };
    try {
      saveState(state);
      notice.textContent = "";
    } catch {
      notice.textContent = "進行を保存できませんでした。このまま遊べますが、再読み込みすると進行が失われることがあります。";
    }
    return true;
  }

  function go(scene, patch) {
    if (update({ ...patch, currentScene: scene })) render(true);
  }

  function show(nextCover) {
    if (activeView !== view) return;
    if (!nextCover && state.currentScene === 1) update({});
    showingCover = nextCover;
    try {
      saveView(nextCover ? "cover" : "story");
    } catch {
      notice.textContent = "表示中の画面を保存できませんでした。このまま遊べます。";
    }
    render(true);
  }

  try {
    const scene = await (cover ? import("./cover.js") : loadScene[state.currentScene - 1]());
    if (activeView !== view) return;
    const article = element("article", "", cover ? "scene cover" : "scene");
    const title = element("h1", scene.title);
    if (cover) {
      scene.render(article, { heading: title, hasProgress: state.currentScene > 1, read: () => show(false), restart });
    } else {
      article.append(title);
      scene.render(article, { state, update, go, openCover: () => show(true) });
    }
    main.replaceChildren(article);
    document.title = `${scene.title} | ${cover ? "サイドチャットストーリー" : "Side Chat Story"}`;
    if (focusTitle) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  } catch (error) {
    if (activeView !== view) return;
    console.error("場面を読み込めませんでした。", error);
    main.replaceChildren(
      element("h1", "場面を読み込めませんでした"),
      element("p", "読み込みをやり直してください。"),
      button("もう一度読み込む", () => render(true)),
    );
  }
}

function restart() {
  if (!window.confirm("進行を消去して、最初から遊びますか？")) return;
  state = initialState();
  showingCover = true;
  try {
    clearState();
    notice.textContent = "";
  } catch {
    notice.textContent = "保存データを消去できませんでした。この画面では最初から遊べます。";
  }
  render(true);
}

resetFooter.querySelector("#restart").addEventListener("click", restart);

render();
