// INPUT DE PESQUISA
const searchInput = document.getElementById("searchInput");

// FILTRAR MÚSICAS AO DIGITAR
searchInput.addEventListener("input", () => {
    const termo = searchInput.value.toLowerCase();

    const items = playlistEl.querySelectorAll("li");

    items.forEach(li => {
        const nome = li.textContent.toLowerCase();

        if (nome.includes(termo)) {
            li.style.display = "flex";  // aparece
        } else {
            li.style.display = "none";  // some
        }
    });
});
