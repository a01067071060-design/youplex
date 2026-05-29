const lessons = [
  {
    id: "QGK6-HdUhSI",
    title: "초간단 집밥 레시피 1",
    description: "재료 손질부터 완성까지 빠르게 따라 하는 첫 번째 요리 영상입니다.",
    embeddable: false,
  },
  {
    id: "GTvnaVWyxqo",
    title: "초간단 집밥 레시피 2",
    description: "짧은 조리 시간으로 완성하는 두 번째 레시피 강의입니다.",
    embeddable: false,
  },
  {
    id: "kXwvdzyiWow",
    title: "초간단 집밥 레시피 3",
    description: "기본 재료를 활용해 부담 없이 만드는 세 번째 요리 영상입니다.",
    embeddable: true,
  },
  {
    id: "jrcj4TtCY-g",
    title: "초간단 집밥 레시피 4",
    description: "마지막 강의에서 한 끼 구성을 완성합니다.",
    embeddable: true,
  },
];

const STORAGE_KEY = "cookflix-progress";
const NOTES_KEY = "cookflix-notes";

let activeIndex = 0;
let activeFilter = "all";
let completed = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));

const lessonRow = document.querySelector("#lessonRow");
const playerMount = document.querySelector("#playerMount");
const currentTitle = document.querySelector("#current-title");
const currentDesc = document.querySelector("#current-desc");
const currentStep = document.querySelector("#current-step");
const completeButton = document.querySelector("[data-complete-current]");
const watchOnYoutube = document.querySelector("#watchOnYoutube");
const ringValue = document.querySelector("#ringValue");
const progressText = document.querySelector("#progressText");
const progressSummary = document.querySelector("#progressSummary");
const notesArea = document.querySelector("#notesArea");

function embedUrl(id, autoplay = false) {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
  });

  if (autoplay) {
    params.set("autoplay", "1");
  }

  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

function thumbnailUrl(id) {
  return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
}

function watchUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}

function renderPlayer(lesson, autoplay = false) {
  if (lesson.embeddable) {
    playerMount.innerHTML = `
      <iframe
        title="${lesson.title}"
        src="${embedUrl(lesson.id, autoplay)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
      ></iframe>
    `;
    return;
  }

  playerMount.innerHTML = `
    <div class="video-preview">
      <img src="${thumbnailUrl(lesson.id)}" alt="${lesson.title} 썸네일">
      <div class="preview-overlay">
        <a class="large-play" href="${watchUrl(lesson.id)}" target="_blank" rel="noreferrer">
          <span aria-hidden="true">▶</span>
          YouTube에서 재생
        </a>
      </div>
    </div>
  `;
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
}

function setActiveLesson(index, autoplay = true) {
  activeIndex = index;
  const lesson = lessons[index];
  renderPlayer(lesson, autoplay);
  currentTitle.textContent = lesson.title;
  currentDesc.textContent = lesson.description;
  currentStep.textContent = `${index + 1} / ${lessons.length}`;
  watchOnYoutube.href = watchUrl(lesson.id);
  renderLessons();
  updateProgress();
  document.querySelector(".watch-band").scrollIntoView({ block: "start" });
}

function toggleLesson(index) {
  const id = lessons[index].id;

  if (completed.has(id)) {
    completed.delete(id);
  } else {
    completed.add(id);
  }

  saveProgress();
  renderLessons();
  updateProgress();
}

function renderLessons() {
  lessonRow.innerHTML = "";

  lessons.forEach((lesson, index) => {
    const isDone = completed.has(lesson.id);
    const isHidden =
      (activeFilter === "todo" && isDone) || (activeFilter === "done" && !isDone);

    const card = document.createElement("article");
    card.className = `lesson-card${index === activeIndex ? " active" : ""}${isDone ? " done" : ""}`;
    card.hidden = isHidden;

    card.innerHTML = `
      <img src="${thumbnailUrl(lesson.id)}" alt="${lesson.title} 썸네일" loading="lazy">
      <div class="card-body">
        <div class="card-topline">
          <span class="episode">EP ${String(index + 1).padStart(2, "0")}</span>
          <span class="status-pill ${isDone ? "done" : ""}">${isDone ? "완료" : "미완료"}</span>
        </div>
        <h3>${lesson.title}</h3>
        <div class="card-actions">
          <button class="play-chip" type="button" aria-label="${lesson.title} 재생">▶</button>
          <button class="check-chip" type="button" aria-label="${lesson.title} 완료 전환">✓</button>
        </div>
      </div>
    `;

    card.querySelector("img").addEventListener("error", (event) => {
      event.currentTarget.src = `https://img.youtube.com/vi/${lesson.id}/hqdefault.jpg`;
    });

    card.querySelector(".play-chip").addEventListener("click", (event) => {
      event.stopPropagation();
      setActiveLesson(index);
    });
    card.querySelector(".check-chip").addEventListener("click", (event) => {
      event.stopPropagation();
      toggleLesson(index);
    });
    card.addEventListener("click", () => setActiveLesson(index));

    lessonRow.appendChild(card);
  });
}

function updateProgress() {
  const doneCount = completed.size;
  const percent = Math.round((doneCount / lessons.length) * 100);
  const circumference = 314;

  ringValue.style.strokeDashoffset = String(circumference - (circumference * percent) / 100);
  progressText.textContent = `${percent}%`;
  progressSummary.textContent =
    doneCount === 0
      ? "아직 완료한 강의가 없습니다."
      : `${lessons.length}개 중 ${doneCount}개 강의를 완료했습니다.`;

  const activeDone = completed.has(lessons[activeIndex].id);
  completeButton.textContent = activeDone ? "완료 취소" : "완료로 표시";
  completeButton.classList.toggle("done", activeDone);
}

document.querySelector("[data-play-featured]").addEventListener("click", () => setActiveLesson(0));
document.querySelector("[data-scroll-lessons]").addEventListener("click", () => {
  document.querySelector("#lessons").scrollIntoView({ block: "start" });
});

completeButton.addEventListener("click", () => toggleLesson(activeIndex));

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => {
      item.classList.toggle("active", item === button);
    });
    renderLessons();
  });
});

notesArea.value = localStorage.getItem(NOTES_KEY) || "";
notesArea.addEventListener("input", () => {
  localStorage.setItem(NOTES_KEY, notesArea.value);
});

document.querySelector("[data-clear-notes]").addEventListener("click", () => {
  notesArea.value = "";
  localStorage.removeItem(NOTES_KEY);
});

renderLessons();
renderPlayer(lessons[activeIndex]);
updateProgress();
