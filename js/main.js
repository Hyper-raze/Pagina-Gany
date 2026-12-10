// ===== Filtro de productos por marca =====
const botonesFiltro = document.querySelectorAll(".filtro-btn");
const tarjetas = document.querySelectorAll(".tarjeta");

const aviso = document.createElement("p");
aviso.className = "sin-productos";
aviso.textContent = "Pronto tendremos productos de esta marca.";
aviso.hidden = true;
document.querySelector(".tarjetas").append(aviso);

botonesFiltro.forEach((boton) => {
  boton.addEventListener("click", () => {
    const marca = boton.dataset.filtro;
    let visibles = 0;

    botonesFiltro.forEach((b) => b.classList.remove("activo"));
    boton.classList.add("activo");

    tarjetas.forEach((tarjeta) => {
      const coincide = marca === "todas" || tarjeta.dataset.marca === marca;
      tarjeta.hidden = !coincide;
      if (coincide) visibles++;
    });

    aviso.hidden = visibles > 0;
  });
});