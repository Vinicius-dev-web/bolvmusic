  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabs = document.querySelectorAll(".tab-section");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {

      // Remove active de todos
      tabBtns.forEach(b => b.classList.remove("active"));
      tabs.forEach(t => t.classList.remove("active"));

      // Ativa o botão clicado
      btn.classList.add("active");

      // Ativa a section correspondente
      const target = btn.getAttribute("data-tab");
      document.getElementById(target).classList.add("active");
    });
  });

  // Deixa a primeira aba visível ao carregar
  document.getElementById("musicas").classList.add("active");