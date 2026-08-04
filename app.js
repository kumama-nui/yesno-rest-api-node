const form = document.querySelector("#question-form");
const questionInput = document.querySelector("#question");
const askButton = document.querySelector("#ask-button");
const status = document.querySelector("#status");
const answerImage = document.querySelector("#answer-image");
const placeholder = document.querySelector("#placeholder");
const answerText = document.querySelector("#answer-text");
const responseState = document.querySelector("#response-state");

const labels = {
  yes: "YES",
  no: "NO",
  maybe: "MAYBE",
};

function setLoading(isLoading) {
  askButton.disabled = isLoading;
  questionInput.disabled = isLoading;
  if (isLoading) {
    responseState.textContent = "LOADING";
  }
  askButton.querySelector("span:first-child").textContent = isLoading ? "問い合わせ中…" : "答えを聞く";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const question = questionInput.value.trim();
  if (!question) {
    status.textContent = "質問を入力してください。";
    status.classList.add("error");
    questionInput.focus();
    return;
  }

  setLoading(true);
  status.textContent = `「${question}」をAPIに問い合わせています…`;
  status.classList.remove("error");

  try {
    const response = await fetch("/api/answer", {
      headers: { Accept: "application/json" },
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "回答を取得できませんでした。");
    }

    answerImage.src = data.image;
    answerImage.hidden = false;
    placeholder.hidden = true;
    answerText.textContent = labels[data.answer] || data.answer.toUpperCase();
    responseState.textContent = "SUCCESS";
    status.textContent = `「${question}」への回答を取得しました。`;
  } catch (error) {
    answerImage.hidden = true;
    placeholder.hidden = false;
    answerText.textContent = "ERROR";
    responseState.textContent = "FAILED";
    status.textContent = error.message;
    status.classList.add("error");
  } finally {
    setLoading(false);
  }
});
