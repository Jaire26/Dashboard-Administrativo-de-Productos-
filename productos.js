let salto = 0;
const limite = 10;
let totalProductos = 0;

const tabla = document.getElementById('cuerpoTabla');
const btnAnterior = document.getElementById('btnAnterior');
const btnSiguiente = document.getElementById('btnSiguiente');
const indicadorPagina = document.getElementById('indicadorPagina');
const buscar = document.getElementById('buscar');
const seleccionarCategoria = document.getElementById('seleccionarCategoria');
const seleccionarOrden = document.getElementById('seleccionarOrden');
const btnNuevoProducto = document.getElementById('btnNuevoProducto');

async function cargarProductos() {
    const consulta = buscar.value;
    const categoria = seleccionarCategoria.value;
    const [ordenarPor, direccion] = seleccionarOrden.value.split('-');

    let url = `https://dummyjson.com/products?limit=${limite}&skip=${salto}&sortBy=${ordenarPor}&order=${direccion}`;

    if (consulta) {
        url = `https://dummyjson.com/products/search?q=${consulta}&limit=${limite}&skip=${salto}`;
    } else if (categoria) {
        url = `https://dummyjson.com/products/category/${categoria}?limit=${limite}&skip=${salto}`;
    }

    try {
        const respuesta = await fetch(url);
        const datos = await respuesta.json();

        totalProductos = datos.total;
        renderizarTabla(datos.products);
        actualizarPaginacion();

    } catch (error) {
        console.error("Error al obtener datos:", error);
    }
}

function renderizarTabla(productos) {
    tabla.innerHTML = '';

    productos.forEach(prod => {
        const fila = document.createElement('tr');

        fila.innerHTML = `
            <td>${prod.id}</td>
            <td><img src="${prod.thumbnail}" class="img-thumb"></td>
            <td><strong>${prod.title}</strong></td>
            <td><span class="badge">${prod.category}</span></td>
            <td>$${prod.price}</td>
            <td class="actions">
                <button class="btn-edit" onclick="editarProducto(${prod.id})">Editar</button>
                <button class="btn-delete" onclick="eliminarProducto(${prod.id}, this)">Eliminar</button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

async function cargarCategorias() {
    try {
        const respuesta = await fetch('https://dummyjson.com/products/category-list');
        const categorias = await respuesta.json();

        categorias.forEach(cat => {
            const opcion = document.createElement('option');
            opcion.value = cat;
            opcion.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
            seleccionarCategoria.appendChild(opcion);
        });

    } catch (e) {
        console.error("Error al cargar categorías", e);
    }
}

btnNuevoProducto.onclick = async () => {
    const titulo = prompt("Nombre del producto:");
    const precio = prompt("Precio:");

    if (titulo && precio) {
        const respuesta = await fetch('https://dummyjson.com/products/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: titulo,
                price: parseFloat(precio),
                category: 'general'
            })
        });

        const datos = await respuesta.json();
        alert(`Éxito: Producto "${datos.title}" creado con ID: ${datos.id} (Simulado)`);
    }
};

async function editarProducto(id) {
    const nuevoNombre = prompt("Nuevo nombre para el producto:");

    if (nuevoNombre) {
        const respuesta = await fetch(`https://dummyjson.com/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: nuevoNombre })
        });

        const datos = await respuesta.json();
        alert(`Actualizado: ${datos.title} (Simulado)`);
        cargarProductos();
    }
}

function eliminarProducto(id, boton) {
    if (confirm(`¿Eliminar producto #${id}?`)) {
        fetch(`https://dummyjson.com/products/${id}`, { method: 'DELETE' })
            .then(respuesta => {
                if (respuesta.ok) {
                    boton.closest('tr').remove();
                    alert("Eliminado correctamente");
                }
            });
    }
}

function actualizarPaginacion() {
    const paginaActual = (salto / limite) + 1;
    const totalPaginas = Math.ceil(totalProductos / limite);

    indicadorPagina.textContent = `Página ${paginaActual} de ${totalPaginas || 1}`;

    btnAnterior.disabled = salto === 0;
    btnSiguiente.disabled = (salto + limite) >= totalProductos;
}

btnSiguiente.onclick = () => {
    salto += limite;
    cargarProductos();
};

btnAnterior.onclick = () => {
    salto -= limite;
    cargarProductos();
};

buscar.onkeypress = (e) => {
    if (e.key === 'Enter') {
        salto = 0;
        cargarProductos();
    }
};

seleccionarCategoria.onchange = () => {
    salto = 0;
    cargarProductos();
};

seleccionarOrden.onchange = () => {
    cargarProductos();
};

cargarCategorias();
cargarProductos();
