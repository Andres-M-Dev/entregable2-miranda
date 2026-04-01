// -----OBJETO "CARRITO"---------

const carrito = {
    productos: JSON.parse(localStorage.getItem("carrito")) || [],

    //----------METODOS------------

    guardar: function() {
        localStorage.setItem("carrito", JSON.stringify(this.productos));
    },

    buscarProducto: function(nombre){
        return this.productos.findIndex(function(item){
            return item.nombre === nombre;
        });
    },

    agregar: function(nombre, precio){
        const buscar = this.buscarProducto(nombre);
        if (buscar !== -1){
            this.productos[buscar].cantidad = this.productos[buscar].cantidad + 1;
        } else{
            this.productos.push({
                nombre: nombre,
                precio: precio,
                cantidad: 1
            });
        }
        this.guardar();
    },

    sumar: function(nombre){
        const buscar = this.buscarProducto(nombre);
        if (buscar !== -1){
            this.productos[buscar].cantidad = this.productos[buscar].cantidad + 1;
            this.guardar();
            return true;
        }
        return false;
    },

    restar: function(nombre){
        const buscar = this.buscarProducto(nombre);
 
        if (buscar !== -1){
            this.productos[buscar].cantidad = this.productos[buscar].cantidad - 1;
            if (this.productos[buscar].cantidad === 0) {
                this.productos.splice(buscar, 1);
            }
            this.guardar();
            return true;
        }
         return false;
    },

    eliminar: function(nombre){
        const buscar = this.buscarProducto(nombre);
        if (buscar !== -1){
            this.productos.splice(buscar, 1);
            this.guardar();
        }
    },

    vaciar: function(){
        this.productos = [];
        this.guardar();
    },

    contarproductos: function(){
        let total = 0;
        for (let i = 0; i < this.productos.length; i++){
            total = total + this.productos[i].cantidad;
        }
         return total;
    },

    calcularTotal: function(){
        let total = 0;
        for (let i = 0; i < this.productos.length; i++){
            const soloNumeros = this.productos[i].precio.replace(/[^0-9]/g, "");
            const precioNum = parseInt(soloNumeros);
            total = total + (precioNum * this.productos[i].cantidad);
        }
        return total;
    }
};

//--------FUNCIONES---------

function mostrarMensaje(elemento, texto, tipo){
    elemento.textContent = texto;
    
    elemento.className = "mensaje mensaje-" + tipo;

    setTimeout(function(){
        elemento.textContent = "";
        elemento.className = "mensaje";
    }, 2500);
}

function actualizarContador(){
    const contador = document.getElementById("contador-carrito");
    if (contador === null){
        return;
    }
    const total = carrito.contarproductos();
    contador.textContent = total;
    if (total > 0){
        contador.classList.add("visible");
    } else{
        contador.classList.remove("visible");
    }
}
 
 //--------LOGICA DE LA TIENDA---------
 
function iniciarTienda(){
    const productos = document.querySelectorAll(".producto");
    productos.forEach(function(producto){
        const botones = producto.querySelectorAll(".botones-compra button");
        const btnRestar  = botones[0];
        const btnAgregar = botones[1]; 
        const btnSumar = botones[2]; 
        const nombre = producto.querySelector("h3").textContent.trim();
        const precio = producto.querySelector(".precio").textContent.trim();
        const mensajeProducto = producto.querySelector(".mensaje-producto");

        btnAgregar.addEventListener("click", function(){
            carrito.agregar(nombre, precio);
            actualizarContador();
            mostrarMensaje(mensajeProducto, "Agregado al carro");
        });
 
        btnSumar.addEventListener("click", function(){
            const agregado = carrito.sumar(nombre);
            if (agregado){
                actualizarContador();
                mostrarMensaje(mensajeProducto," +1 ");
            }else{
                mostrarMensaje(mensajeProducto,"No agregado al carro");
            }
        });
 
        btnRestar.addEventListener("click", function(){
            const restado = carrito.restar(nombre);
            if (restado){
                actualizarContador();
                mostrarMensaje(mensajeProducto, "-1");
            }else{
                mostrarMensaje(mensajeProducto, "No agregado al carro");
            }
        });
 
    });
 
}

//--------LOGICA DEL CARRITO-----------

function iniciarCarrito(){
    const cuerpoTabla = document.getElementById("cuerpo-tabla");
    const totalCarrito = document.getElementById("total-carrito");
    const contenedorTabla = document.getElementById("contenedor-tabla");
    const avisoVacio = document.getElementById("carrito-vacio");
    const mensajeProducto = document.getElementById("mensaje-feedback");

    function dibujarTabla() {
        cuerpoTabla.innerHTML = "";
        for (let i = 0; i < carrito.productos.length; i++){
            const item = carrito.productos[i];
            const soloNumeros = item.precio.replace(/[^0-9]/g, "");
            const subtotal = parseInt(soloNumeros) * item.cantidad;
            const fila = document.createElement("tr");
            fila.innerHTML =
                "<td>" + item.nombre + "</td>" +
                "<td>" + item.precio + "</td>" +
                "<td class='celda-cantidad'>" +
                    "<button class='btn-restar-carrito' data-nombre='" + item.nombre + "'>-</button>" +
                    "<span>" + item.cantidad + "</span>" +
                    "<button class='btn-sumar-carrito'  data-nombre='" + item.nombre + "'>+</button>" +
                "</td>" +
                "<td>$" + subtotal.toLocaleString("es-CL") + " CLP</td>" +
                "<td>" +
                    "<button class='btn-eliminar' data-nombre='" + item.nombre + "'>Eliminar</button>" +
                "</td>";
 
            cuerpoTabla.appendChild(fila);
        }

        const totalFormateado = carrito.calcularTotal().toLocaleString("es-CL");
        totalCarrito.textContent = "Total: $" + totalFormateado + " CLP";
        if (carrito.productos.length === 0) {
            contenedorTabla.style.display = "none";
            avisoVacio.style.display = "block";
        } else {
            contenedorTabla.style.display = "block";
            avisoVacio.style.display = "none";
        }
        actualizarContador();
    }

    cuerpoTabla.addEventListener("click", function(evento){
        const boton  = evento.target;
        const nombre = boton.dataset.nombre;
        if (boton.classList.contains("btn-eliminar")){
            carrito.eliminar(nombre);
            dibujarTabla();
            mostrarMensaje(mensajeProducto, "🗑️ " + nombre + " eliminado");
        }
        if (boton.classList.contains("btn-sumar-carrito")){
            carrito.sumar(nombre);
            dibujarTabla();
        }
        if (boton.classList.contains("btn-restar-carrito")){
            carrito.restar(nombre);
            dibujarTabla();
        }
    });

    document.getElementById("btn-vaciar").addEventListener("click", function(){
        carrito.vaciar();
        dibujarTabla();
        mostrarMensaje(mensajeProducto, "🗑️ Carrito vaciado");
    });
 
    document.getElementById("btn-comprar").addEventListener("click", function(){
        mostrarMensaje(mensajeProducto, "Pasarela de pago próximamente disponible");
    });

    dibujarTabla();
 
}
 
 //-----INICIO----

document.addEventListener("DOMContentLoaded", function(){
    actualizarContador();
    if (document.querySelector(".productos") !== null){
        iniciarTienda();
    }
    if (document.getElementById("cuerpo-tabla") !== null) {
        iniciarCarrito();
    }
});