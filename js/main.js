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
// ===== Carrito de compras con pedido por WhatsApp =====
(() => {
  const CLAVE = "carrito-ganybygaby";

  const enlaceWhatsApp = document.querySelector('a[href*="wa.me/"]');
  const numeroWhatsApp = enlaceWhatsApp
    ? new URL(enlaceWhatsApp.href).pathname.replace("/", "")
    : "";

  const botonAbrir = document.getElementById("carrito-abrir");
  const botonCerrar = document.getElementById("carrito-cerrar");
  const fondo = document.getElementById("carrito-fondo");
  const panel = document.getElementById("carrito");
  const lista = document.getElementById("carrito-lista");
  const contador = document.getElementById("carrito-contador");
  const totalTexto = document.getElementById("carrito-total");
  const botonPedir = document.getElementById("carrito-pedir");
  const botonVaciar = document.getElementById("carrito-vaciar");

  if (!panel) return;

  const formatear = (n) =>
    "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  const esc = (t) =>
    String(t).replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );

  // Precios actuales de la página, por nombre de producto
  const precios = {};
  document.querySelectorAll(".tarjeta").forEach((tarjeta) => {
    const nombre = tarjeta.querySelector("h3").textContent.trim();
    const precio =
      parseInt(tarjeta.querySelector("strong").textContent.replace(/\D/g, ""), 10) || 0;
    precios[nombre] = precio;
  });

  // Cargar el carrito guardado y actualizar precios
  let carrito = [];
  try {
    carrito = JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch (e) {
    carrito = [];
  }
  carrito = carrito
    .filter((p) => p.nombre in precios && p.cantidad > 0)
    .map((p) => ({ ...p, precio: precios[p.nombre] }));

  const guardar = () => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(carrito));
    } catch (e) {}
  };

  const abrir = () => {
    panel.classList.add("abierto");
    fondo.classList.add("visible");
  };

  const cerrar = () => {
    panel.classList.remove("abierto");
    fondo.classList.remove("visible");
  };

  const dibujar = () => {
    let total = 0;
    let cantidadTotal = 0;

    if (carrito.length === 0) {
      lista.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío.</p>';
    } else {
      lista.innerHTML = carrito
        .map((item, i) => {
          const subtotal = item.precio * item.cantidad;
          total += subtotal;
          cantidadTotal += item.cantidad;
          return `
            <div class="carrito-item">
              <div>
                <h3>${esc(item.nombre)}</h3>
                <small>${formatear(item.precio)} c/u</small>
                <div class="carrito-cantidad">
                  <button type="button" data-accion="menos" data-i="${i}" aria-label="Quitar una unidad">−</button>
                  <span>${item.cantidad}</span>
                  <button type="button" data-accion="mas" data-i="${i}" aria-label="Agregar una unidad">+</button>
                </div>
              </div>
              <div class="carrito-item-derecha">
                <button type="button" class="carrito-quitar" data-accion="quitar" data-i="${i}">Quitar</button>
                <strong>${formatear(subtotal)}</strong>
              </div>
            </div>`;
        })
        .join("");
    }

    contador.textContent = cantidadTotal;
    totalTexto.textContent = formatear(total);
    botonPedir.disabled = carrito.length === 0;
    guardar();
  };

  // Botón "Agregar al carrito" en cada tarjeta
  document.querySelectorAll(".tarjeta").forEach((tarjeta) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn-agregar";
    boton.textContent = "Agregar al carrito";
    tarjeta.append(boton);

    boton.addEventListener("click", () => {
      const nombre = tarjeta.querySelector("h3").textContent.trim();
      const existente = carrito.find((p) => p.nombre === nombre);

      if (existente) {
        existente.cantidad++;
      } else {
        carrito.push({ nombre, precio: precios[nombre], cantidad: 1 });
      }

      dibujar();
      boton.textContent = "¡Agregado!";
      setTimeout(() => (boton.textContent = "Agregar al carrito"), 1000);
    });
  });

  // Botones +, − y Quitar dentro del carrito
  lista.addEventListener("click", (e) => {
    const boton = e.target.closest("button[data-accion]");
    if (!boton) return;

    const i = Number(boton.dataset.i);
    const item = carrito[i];
    if (!item) return;

    if (boton.dataset.accion === "mas") item.cantidad++;
    if (boton.dataset.accion === "menos") item.cantidad--;
    if (boton.dataset.accion === "quitar" || item.cantidad <= 0) {
      carrito.splice(i, 1);
    }

    dibujar();
  });

  botonVaciar.addEventListener("click", () => {
    carrito = [];
    dibujar();
  });

  // Pedido por WhatsApp
  botonPedir.addEventListener("click", () => {
    if (carrito.length === 0) return;

    if (!numeroWhatsApp) {
      alert("No se encontró el número de WhatsApp de la tienda.");
      return;
    }

    let total = 0;
    const lineas = carrito.map((item, i) => {
      const subtotal = item.precio * item.cantidad;
      total += subtotal;
      return `${i + 1}. ${item.nombre} x${item.cantidad} - ${formatear(item.precio)} c/u = ${formatear(subtotal)}`;
    });

    const mensaje = `Hola, quiero hacer este pedido:\n\n${lineas.join("\n")}\n\nTotal: ${formatear(total)}`;
    window.open(
      `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`,
      "_blank",
      "noopener",
    );
  });

  // Abrir y cerrar el carrito
  botonAbrir.addEventListener("click", abrir);
  botonCerrar.addEventListener("click", cerrar);
  fondo.addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrar();
  });

  dibujar();
})();