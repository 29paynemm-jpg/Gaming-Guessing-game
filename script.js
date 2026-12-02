const characters = [
  ["cloud-strife", "Cloud Strife", "Final Fantasy VII"],
  ["tifa-lockhart", "Tifa Lockhart", "Final Fantasy VII"],
  ["mario", "Mario", "Super Mario Bros."],
  ["princess-peach", "Princess Peach", "Super Mario Bros."],
  ["kratos", "Kratos", "God of War"],
  ["atreus", "Atreus", "God of War"],
  ["lara-croft", "Lara Croft", "Tomb Raider"],
  ["sonic", "Sonic", "Sonic the Hedgehog"],
  ["tails", "Tails", "Sonic the Hedgehog"],
  ["link", "Link", "The Legend of Zelda"],
  ["zelda", "Princess Zelda", "The Legend of Zelda"],
  ["master-chief", "Master Chief", "Halo"],
  ["cortana", "Cortana", "Halo"],
  ["pikachu", "Pikachu", "Pokémon"],
  ["jigglypuff", "Jigglypuff", "Pokémon"],
  ["samus-aran", "Samus Aran", "Metroid"],
  ["ridley", "Ridley", "Metroid"],
  ["nathan-drake", "Nathan Drake", "Uncharted"],
  ["chloe-frazer", "Chloe Frazer", "Uncharted"],
  ["arthur-morgan", "Arthur Morgan", "Red Dead Redemption 2"],
  ["ellie", "Ellie", "The Last of Us"],
  ["joel", "Joel", "The Last of Us"],
  ["geralt", "Geralt of Rivia", "The Witcher 3"],
  ["ciri", "Ciri", "The Witcher 3"],
  ["jill-valentine", "Jill Valentine", "Resident Evil"],
  ["leon-kennedy", "Leon S. Kennedy", "Resident Evil"],
  ["ryu", "Ryu", "Street Fighter"],
  ["chun-li", "Chun-Li", "Street Fighter"],
  ["scorpion", "Scorpion", "Mortal Kombat"],
  ["kitana", "Kitana", "Mortal Kombat"],
  ["jin-sakai", "Jin Sakai", "Ghost of Tsushima"],
  ["aloy", "Aloy", "Horizon"],
  ["dante", "Dante", "Devil May Cry"],
  ["sora", "Sora", "Kingdom Hearts"]
];

const app = document.querySelector("#app");
let score = 0;
let streak = 0;
let locked = false;

function getRecords() {
  try {
    return JSON.parse(localStorage.getItem("guess-the-game-records")) || { bestScore: 0, bestStreak: 0 };
  } catch {
    return { bestScore: 0, bestStreak: 0 };
  }
}

function saveRecords(records) {
  localStorage.setItem("guess-the-game-records", JSON.stringify(records));
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function renderStart() {
  const records = getRecords();
  app.innerHTML = `
    <section class="screen">
      <div class="dot-grid"></div>
      <div class="content">
        <div class="eyebrow">The character quiz</div>
        <h1>Guess the<span>Game<i>.</i></span></h1>
        <p class="subtitle">You know the heroes. But can you match them to the worlds they came from?</p>
        <button class="primary-button" id="start-button" type="button">Start playing <span aria-hidden="true">→</span></button>
        <div class="records">
          <div class="record"><span>Best score</span><strong>${records.bestScore.toLocaleString()}</strong></div>
          <div class="record"><span>Best streak</span><strong>${records.bestStreak} in a row</strong></div>
        </div>
      </div>
    </section>
  `;
  document.querySelector("#start-button").addEventListener("click", startGame);
}

function startGame() {
  score = 0;
  streak = 0;
  locked = false;
  renderQuestion();
}

function renderQuestion() {
  locked = false;
  const character = characters[Math.floor(Math.random() * characters.length)];
  const gameNames = [...new Set(characters.map((item) => item[2]))];
  const wrongGames = shuffle(gameNames.filter((game) => game !== character[2])).slice(0, 3);
  const choices = shuffle([character[2], ...wrongGames]);
  const records = getRecords();

  app.innerHTML = `
    <section class="screen">
      <div class="dot-grid"></div>
      <div class="content">
        <div class="game-header">
          <div class="eyebrow">Round live</div>
          <div class="stats">
            <div><span>Score</span><strong>${score}</strong></div>
            <div><span>Streak</span><strong>${streak}</strong></div>
          </div>
        </div>
        <div class="question-card">
          <p>Which game is this character from?</p>
          <h2>${character[1]}</h2>
        </div>
        <div class="answers">
          ${choices.map((choice) => `<button class="answer" type="button" data-answer="${choice.replaceAll('"', "&quot;")}">${choice}</button>`).join("")}
        </div>
      </div>
    </section>
  `;

  document.querySelectorAll(".answer").forEach((button) => {
    button.addEventListener("click", () => answer(button, character[2]));
  });
}

function answer(button, correctAnswer) {
  if (locked) return;
  locked = true;

  const selected = button.dataset.answer;
  const correct = selected === correctAnswer;

  document.querySelectorAll(".answer").forEach((choice) => {
    choice.disabled = true;
    if (choice.dataset.answer === correctAnswer) choice.classList.add("correct");
  });

  if (!correct) {
    button.classList.add("wrong");
    window.setTimeout(renderGameOver, 650);
    return;
  }

  streak += 1;
  score += 100 + Math.min((streak - 1) * 10, 50);
  const records = getRecords();
  saveRecords({
    bestScore: Math.max(records.bestScore, score),
    bestStreak: Math.max(records.bestStreak, streak)
  });
  window.setTimeout(renderQuestion, 650);
}

function renderGameOver() {
  const records = getRecords();
  app.innerHTML = `
    <section class="screen game-over">
      <div class="dot-grid"></div>
      <div class="content">
        <div class="eyebrow">Run complete</div>
        <h2>Game over.</h2>
        <p class="subtitle">Final score: <strong>${score}</strong> · Best streak: <strong>${records.bestStreak}</strong></p>
        <button class="primary-button" id="play-again" type="button">Play again <span aria-hidden="true">→</span></button>
        <br />
        <button class="primary-button" id="home-button" type="button">Back home</button>
      </div>
    </section>
  `;
  document.querySelector("#play-again").addEventListener("click", startGame);
  document.querySelector("#home-button").addEventListener("click", renderStart);
}

renderStart();
