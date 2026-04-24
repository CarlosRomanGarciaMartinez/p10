import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, collection, addDoc, getDocs, deleteDoc, doc, getDoc, updateDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDxlLVQ6pCouSSJZxg_MlHe4gI5SdYEaYE",
  authDomain: "crud-firebase-app-577c3.firebaseapp.com",
  projectId: "crud-firebase-app-577c3",
  storageBucket: "crud-firebase-app-577c3.firebasestorage.app",
  messagingSenderId: "234518384586",
  appId: "1:234518384586:web:7d7af2e32e210dde6d4933"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const productosRef = collection(db, "productos");

// VARIABLE PARA SABER SI ESTAMOS EDITANDO
let editId = null;

// GUARDAR O ACTUALIZAR
window.agregarProducto = async () => {
    const nombre = document.getElementById("name").value;
    const precio = document.getElementById("price").value;
    const stock = document.getElementById("stock").value;

    if (nombre === "" || precio === "") {
        alert("Campos vacíos");
        return;
    }

    try {
        if (editId === null) {
            // SI NO HAY ID, ES NUEVO
            await addDoc(productosRef, { nombre, precio, stock });
            alert("Producto guardado");
        } else {
            // SI HAY ID, ACTUALIZAMOS EL EXISTENTE
            const ref = doc(db, "productos", editId);
            await updateDoc(ref, { nombre, precio, stock });
            alert("Producto actualizado");
            editId = null; // Resetear después de editar
        }

        document.getElementById("product-form").reset();
        mostrarProductos();
    } catch (error) {
        console.error(error);
        alert("Error al procesar");
    }
};

// MOSTRAR PRODUCTOS (CON BOTÓN EDITAR)
async function mostrarProductos() {
    const tabla = document.getElementById("product-list");
    if (!tabla) return; 

    // Mensaje temporal mientras cargan los datos
    tabla.innerHTML = "<tr><td colspan='4'>Cargando productos...</td></tr>";

    try {
        const querySnapshot = await getDocs(productosRef);
        tabla.innerHTML = ""; // Limpiamos la tabla para llenarla

        querySnapshot.forEach((docu) => {
            const data = docu.data();
            
            // Usamos || 0 por si algún producto no tiene stock guardado aún
            tabla.innerHTML += `
                <tr>
                    <td>${data.nombre}</td>
                    <td>$${data.precio}</td>
                    <td>${data.stock || 0}</td>
                    <td>
                        <button class="edit-btn" style="background-color: #2196F3; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; margin-right: 5px;" onclick="prepararEdicion('${docu.id}')">
                            Editar
                        </button>
                        <button class="delete-btn" style="background-color: #f44336; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;" onclick="eliminarProducto('${docu.id}')">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al mostrar productos:", error);
        tabla.innerHTML = "<tr><td colspan='4'>Error al cargar datos</td></tr>";
    }
}

// FUNCIÓN PARA CARGAR LOS DATOS EN EL FORMULARIO
window.prepararEdicion = async (id) => {
    const docRef = doc(db, "productos", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const producto = docSnap.data();
        // Llenamos los inputs con lo que hay en la base de datos
        document.getElementById("name").value = producto.nombre;
        document.getElementById("price").value = producto.precio;
        document.getElementById("stock").value = producto.stock;
        
        // Guardamos el ID para saber que la próxima vez que den click a "Guardar" es una edición
        editId = id;
        
        // Opcional: mover el foco al primer input
        document.getElementById("name").focus();
    }
};

window.eliminarProducto = async (id) => {
    if (confirm("¿Eliminar?")) {
        await deleteDoc(doc(db, "productos", id));
        mostrarProductos();
    }
};

mostrarProductos();