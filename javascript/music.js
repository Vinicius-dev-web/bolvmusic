// ELEMENTOS
const musicInput = document.getElementById("musicInput");
const coverInput = document.getElementById("coverInput");
const uploadArea = document.getElementById("uploadAreaMusic");
const playlistEl = document.getElementById("playlist");
const musicCover = document.getElementById("musicCover");

// Botões
const playBtn = document.getElementById("playBtn");
const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");
const repeatBtn = document.getElementById("repeatBtn");
const shuffleBtn = document.getElementById("randonBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

// Barra de progresso
const seek = document.getElementById("seek");

const audio = new Audio();

// Variáveis
let playlist = [];
let index = 0;
let isPlaying = false;
let repeatMode = false;
let shuffleMode = false;

let tempMusic = null;
let tempCover = null;

// ----------------------------------------------------------
// INDEXEDDB
// ----------------------------------------------------------
let db;

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("MusicDB", 2);

        request.onupgradeneeded = (event) => {
            db = event.target.result;

            if (!db.objectStoreNames.contains("musics")) {
                const store = db.createObjectStore("musics", { keyPath: "id", autoIncrement: true });
                store.createIndex("name", "name", { unique: false });
            }
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            resolve();
        };

        request.onerror = (event) => reject(event.target.error);
    });
}

function saveMusicToDB(name, fileBlob, coverBlob) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction("musics", "readwrite");
        const store = tx.objectStore("musics");

        store.add({
            name,
            file: fileBlob,
            cover: coverBlob || null
        });

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

function deleteMusicFromDB(id) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction("musics", "readwrite");
        const store = tx.objectStore("musics");

        store.delete(id);

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

function loadMusicsFromDB() {
    return new Promise((resolve) => {
        const tx = db.transaction("musics", "readonly");
        const store = tx.objectStore("musics");
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
    });
}

// ----------------------------------------------------------
// UPLOAD — MÚSICA + CAPA OBRIGATÓRIAS
// ----------------------------------------------------------

// Clicar na área → abre seletor de música
uploadArea.addEventListener("click", () => {
    musicInput.click();
});

// Selecionou música → agora pede a capa
musicInput.addEventListener("change", () => {
    tempMusic = musicInput.files[0] || null;

    if (!tempMusic) return;

    if (!tempMusic.name.endsWith(".mp3")) {
        alert("Apenas arquivos .mp3 são permitidos!");
        tempMusic = null;
        return;
    }

    coverInput.click(); // Pede a capa
});

// Selecionou capa → preview + salvar
coverInput.addEventListener("change", async () => {
    tempCover = coverInput.files[0] || null;

    // ------------------------------------
    // MOSTRAR PREVIEW DA CAPA SELECIONADA
    // ------------------------------------
    if (tempCover) {
        const previewURL = URL.createObjectURL(tempCover);
        musicCover.src = previewURL; // Mostra a capa ANTES de salvar
    }

    if (!tempMusic || !tempCover) {
        alert("Você precisa selecionar a MÚSICA e a CAPA!");
        tempMusic = null;
        tempCover = null;
        return;
    }

    // Salvar no banco
    await saveMusicToDB(
        tempMusic.name.replace(".mp3", ""),
        tempMusic,
        tempCover
    );

    // Reset
    tempMusic = null;
    tempCover = null;
    musicInput.value = "";
    coverInput.value = "";

    loadPlaylistFromDB();
});

// ----------------------------------------------------------
// CARDS MANUAIS
// ----------------------------------------------------------
function loadManualCards() {
    const cards = document.querySelectorAll(".music-item.manual");

    cards.forEach(card => {
        const name = card.dataset.name;
        const src = card.dataset.src;
        const cover = card.dataset.cover;

        const manualObj = {
            id: "manual_" + Math.random(),
            name,
            src,
            cover   // <- caminho direto funciona SIM
        };

        playlist.push(manualObj);

        card.addEventListener("click", () => {
            // marca o índice certo
            index = playlist.indexOf(manualObj);

            // muda a capa do player
            musicCover.src = manualObj.cover;

            // carrega e toca
            loadMusic();
            playMusic();

            // visual: ativar card
            document.querySelectorAll(".music-item").forEach(item => item.classList.remove("active"));
            card.classList.add("active");
        });
    });
}


// ----------------------------------------------------------
// CARREGAR PLAYLIST
// ----------------------------------------------------------
async function loadPlaylistFromDB() {
    playlist = [];

    const musics = await loadMusicsFromDB();

    playlist = musics.map(m => ({
        id: m.id,
        name: m.name,
        src: URL.createObjectURL(m.file),
        cover: m.cover ? URL.createObjectURL(m.cover) : "default.png"
    }));

    renderPlaylist();
    loadMusic();
}

// ----------------------------------------------------------
// RENDERIZAR PLAYLIST
// ----------------------------------------------------------
function renderPlaylist() {
    playlistEl.innerHTML = "";

    playlist.forEach((music, i) => {
        const li = document.createElement("li");
        li.classList.add("music-item");

        const img = document.createElement("img");
        img.src = music.cover;
        img.classList.add("cover-thumb");

        const nameSpan = document.createElement("span");
        nameSpan.textContent = music.name;

        li.appendChild(img);
        li.appendChild(nameSpan);

        // Clique no card
        li.addEventListener("click", () => {

            // REMOVE BORDA DE TODOS
            document.querySelectorAll(".music-item").forEach(el => {
                el.classList.remove("active");
            });

            // ADICIONA BORDA NO CLICADO
            li.classList.add("active");

            // LÓGICA DO PLAYER
            index = i;
            loadMusic();
            playMusic();
        });

        // Mantém borda no item que está tocando
        if (i === index) li.classList.add("active");

        playlistEl.appendChild(li);
    });
}



// ----------------------------------------------------------
// CARREGAR MÚSICA
// ----------------------------------------------------------
function loadMusic() {
    if (!playlist.length) return;

    const m = playlist[index];

    audio.src = m.src;
    musicCover.src = m.cover;

    document.querySelectorAll(".music-item").forEach((li, i) => {
        li.classList.toggle("active", i === index);
    });
}

// ----------------------------------------------------------
// CONTROLES
// ----------------------------------------------------------
function playMusic() {
    audio.play();
    isPlaying = true;
    playBtn.innerHTML = `<i class="bi bi-pause-fill"></i>`;
}

function pauseMusic() {
    audio.pause();
    isPlaying = false;
    playBtn.innerHTML = `<i class="bi bi-play-fill"></i>`;
}

playBtn.addEventListener("click", () => {
    if (!playlist.length) return;
    isPlaying ? pauseMusic() : playMusic();
});

nextBtn.addEventListener("click", () => {
    index = shuffleMode
        ? Math.floor(Math.random() * playlist.length)
        : (index + 1) % playlist.length;
    loadMusic();
    playMusic();
});

backBtn.addEventListener("click", () => {
    index = index === 0 ? playlist.length - 1 : index - 1;
    loadMusic();
    playMusic();
});

shuffleBtn.addEventListener("click", () => {
    shuffleMode = !shuffleMode;
    shuffleBtn.style.color = shuffleMode ? "#0f0" : "#fff";
});

repeatBtn.addEventListener("click", () => {
    repeatMode = !repeatMode;
    repeatBtn.style.color = repeatMode ? "#0f0" : "#fff";
});

audio.addEventListener("ended", () => {
    repeatMode ? playMusic() : nextMusic();
});

// Barra de progresso
audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        seek.max = audio.duration;
        seek.value = audio.currentTime;
    }
});

seek.addEventListener("input", () => {
    audio.currentTime = seek.value;
});

// Apagar música atual
clearAllBtn.addEventListener("click", async () => {
    if (!playlist.length) return;

    const m = playlist[index];

    if (m.id.toString().startsWith("manual_")) {
        alert("Músicas manuais não podem ser apagadas.");
        return;
    }

    if (!confirm(`Apagar "${m.name}"?`)) return;

    await deleteMusicFromDB(m.id);
    loadPlaylistFromDB();
});

// ======== ATUALIZAR BARRA DE PROGRESSO ========

// Atualiza visualmente a barra (CSS)
function updateSeekBar() {
    const percent = (seek.value / seek.max) * 100;
    seek.style.setProperty("--value", percent);
}

// Música tocando → atualizar barra + bolinha
audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;

    seek.max = audio.duration;
    seek.value = audio.currentTime;

    updateSeekBar();
});

// Usuário arrastando a barra → atualizar música + barra
seek.addEventListener("input", () => {
    audio.currentTime = seek.value;
    updateSeekBar();
});

// Atualiza logo ao carregar a música
audio.addEventListener("loadedmetadata", () => {
    seek.max = audio.duration;
    seek.value = 0;
    updateSeekBar();
});


// Inicializar
openDatabase().then(async () => {
    await loadPlaylistFromDB();
    loadManualCards();
});
