
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    getAuth,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyCF9J-W4XbZUyPUMGw_nidDKSVGZOUmQP4",
    authDomain: "generadorqr-3f796.firebaseapp.com",
    projectId: "generadorqr-3f796",
    storageBucket: "generadorqr-3f796.firebasestorage.app",
    messagingSenderId: "37770222805",
    appId: "1:37770222805:web:0aa75da1eaff7875d2965c"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ELEMENTOS
const btnGenerar = document.getElementById("btnGenerar");
const btnInformacion = document.getElementById("btnInformacion");

const seccionGenerar = document.getElementById("seccionGenerar");
const seccionInformacion = document.getElementById("seccionInformacion");

const texto = document.getElementById("texto");
const generar = document.getElementById("generar");
const descargar = document.getElementById("descargar");
const codigoQR = document.getElementById("codigoQR");
const estado = document.getElementById("estado");

const usuario = document.getElementById("usuario");
const contrasena = document.getElementById("contrasena");
const btnLogin = document.getElementById("btnLogin");
const mensajeLogin = document.getElementById("mensajeLogin");

const login = document.getElementById("login");
const panelInformacion = document.getElementById("panelInformacion");
const listaInformacion = document.getElementById("listaInformacion");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");

let qrGenerado = false;

// INICIAR SESION ANONIMA EN FIREBASE
async function conectarFirebase() {
    if (!auth.currentUser) {
        await signInAnonymously(auth);
    }
}

// CAMBIAR APARTADOS
btnGenerar.addEventListener("click", () => {
    seccionGenerar.hidden = false;
    seccionInformacion.hidden = true;
});

btnInformacion.addEventListener("click", () => {
    seccionGenerar.hidden = true;
    seccionInformacion.hidden = false;
});

// GENERAR QR
function generarCodigoQR(contenido) {
    if (!contenido) {
        estado.textContent = "Escribe información primero.";
        return false;
    }

    codigoQR.innerHTML = "";

    new QRCode(codigoQR, {
        text: contenido,
        width: 220,
        height: 220,
        correctLevel: QRCode.CorrectLevel.H
    });

    qrGenerado = true;
    descargar.disabled = false;
    estado.textContent = "Código QR generado correctamente.";

    return true;
}

// GUARDAR EN FIREBASE
async function guardarEnFirebase(contenido) {
    try {
        estado.textContent = "Guardando información...";

        await conectarFirebase();

        await addDoc(collection(db, "codigosQR"), {
            contenido: contenido,
            fechaCreacion: serverTimestamp()
        });

        estado.textContent = "¡QR generado y guardado correctamente!";

    } catch (error) {
        console.error("Error al guardar:", error);
        estado.textContent = "Error al guardar en Firebase.";
    }
}

// BOTON GENERAR
generar.addEventListener("click", async () => {
    const contenido = texto.value.trim();

    if (generarCodigoQR(contenido)) {
        await guardarEnFirebase(contenido);
    }
});

// DESCARGAR QR
descargar.addEventListener("click", () => {
    if (!qrGenerado) return;

    const canvas = codigoQR.querySelector("canvas");
    const imagen = codigoQR.querySelector("img");

    const enlace = document.createElement("a");
    enlace.download = "codigo-qr.png";

    if (canvas) {
        enlace.href = canvas.toDataURL("image/png");
    } else if (imagen) {
        enlace.href = imagen.src;
    } else {
        return;
    }

    enlace.click();
});

// INICIAR SESION DE DEMOSTRACION
btnLogin.addEventListener("click", async () => {
    const nombre = usuario.value.trim();
    const clave = contrasena.value;

    if (nombre === "mario" && clave === "mario1") {
        mensajeLogin.textContent = "Acceso correcto.";
        mensajeLogin.style.color = "green";

        try {
            await conectarFirebase();

            login.hidden = true;
            panelInformacion.hidden = false;

            await cargarInformacion();

        } catch (error) {
            console.error(error);
            mensajeLogin.textContent = "No se pudo conectar con Firebase.";
        }

    } else {
        mensajeLogin.textContent = "Usuario o contraseña incorrectos.";
        mensajeLogin.style.color = "red";
    }
});

// MOSTRAR INFORMACION GUARDADA
async function cargarInformacion() {
    listaInformacion.innerHTML = "Cargando información...";

    try {
        const consulta = await getDocs(collection(db, "codigosQR"));

        listaInformacion.innerHTML = "";

        if (consulta.empty) {
            listaInformacion.textContent = "Todavía no hay información guardada.";
            return;
        }

        consulta.forEach((documento) => {
            const datos = documento.data();

            const tarjeta = document.createElement("div");
            const contenido = document.createElement("p");
            const fecha = document.createElement("small");

            contenido.textContent = datos.contenido || "Sin contenido";

            fecha.textContent = datos.fechaCreacion
                ? datos.fechaCreacion.toDate().toLocaleString("es-MX")
                : "Fecha no disponible";

            tarjeta.appendChild(contenido);
            tarjeta.appendChild(fecha);

            listaInformacion.appendChild(tarjeta);
        });

    } catch (error) {
        console.error("Error al consultar:", error);
        listaInformacion.textContent =
            "No se pudo cargar la información. Revisa las reglas de Firestore.";
    }
}

// CERRAR SESION DEL APARTADO
btnCerrarSesion.addEventListener("click", () => {
    panelInformacion.hidden = true;
    login.hidden = false;

    usuario.value = "";
    contrasena.value = "";
    mensajeLogin.textContent = "";
});
