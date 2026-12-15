"use strict";
// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: (escribe aquí el tuyo: Hotel, Gimnasio, Taller, Autoescuela o Restaurante)
// =============================================================================

// Funciones de pintado que se dan hechas (ver ui.js).
import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";

// Prueba de carga: si ves este mensaje en la consola, el script está enlazado.
console.log("app.js cargado correctamente");
mostrarEstado("app.js cargado correctamente");

// -----------------------------------------------------------------------------
// 1.1 · Objetos literales
// Reto: representar la factura principal con sus datos, su cliente y su
// proveedor; consultar y actualizar propiedades y mostrar la ficha.
// -----------------------------------------------------------------------------

// Configuración común a todas las facturas.
// Object.freeze() impide modificarla: en un módulo, intentarlo lanza un TypeError.
const configuracion = Object.freeze({
  iva: 0.21,
  moneda: "€"
});

// Datos del emisor con propiedades abreviadas: la clave coincide con la variable.
const nombre = "AutoFull S.L.";
const cif = "B00000000";
const ciudad = "Jaén";
const emisor = { nombre, cif, ciudad }; // Renombrado a 'emisor' para no confundirlo con 'expediente'

// Factura principal: datos simples y objetos anidados.
const facturaClases = {
  numero: "F-2026-0001",
  fecha: "2026-12-02",
  emisor, // Incluimos los datos de la autoescuela
  alumno: {
    nombre: "Lucía Martín",
    dni: "12345678Z",
    email: "lucia@example.com"
  },
  expediente: {
    permiso: "B",
    profesor: "Juan Ángel Vílchez Serrano",
    incluyeExamen: true,
    tasaExamen: 30
  },
  concepto: "Clase práctica",
  clases: 2,
  precioPorHora: 35,
  pagada: false
};


// Consultar propiedades: con punto o con corchetes.
console.log(facturaClases.fecha);                  // "2026-12-02"
console.log(facturaClases.alumno["dni"]);          // "12345678Z"
console.log(facturaClases.expediente.profesor);    // "Matías Soportujar Peláez"

// Con corchetes, el nombre de la propiedad puede estar en una variable.
const campo = "clases";
console.log(facturaClases[campo]); // 2
console.log(facturaClases.campo);  // undefined

// Modificar, añadir y eliminar propiedades en 'facturaClases'.
facturaClases.expediente.profesor = "Matías Soportujar Peláez"; // He cambiado el nombre de profesor
facturaClases.clases = 3;                          // Modifica (antes tenía 2)
facturaClases.notaInterna = "Revisar matrícula";   // Añade...
delete facturaClases.notaInterna;                  // ...y elimina

// Mostrar la ficha en la página (#ficha-principal).
const importe = facturaClases.clases * facturaClases.precioPorHora;

pintarFicha("#ficha-principal", `Factura ${facturaClases.numero}`, {
  Fecha: facturaClases.fecha,
  Autoescuela: `${facturaClases.emisor.nombre} (${facturaClases.emisor.cif})`,
  Cliente: facturaClases.alumno.nombre,
  DNI: facturaClases.alumno.dni,
  Profesor: facturaClases.expediente.profesor,
  Concepto: `${facturaClases.concepto} (Permiso ${facturaClases.expediente.permiso})`,
  Clases: facturaClases.clases,
  "Precio por hora": `${facturaClases.precioPorHora} ${configuracion.moneda}`,
  Importe: `${importe} ${configuracion.moneda}`
});


// -----------------------------------------------------------------------------
// 1.2 · Referencias y copia
// Reto: crear la factura F-2026-0002 para el mismo cliente a partir de la
// primera, sin modificar la original, y mostrarla en #oferta.
// -----------------------------------------------------------------------------

// ❌ Asignar NO copia: alias y factura son el mismo objeto.
const alias = facturaClases;
console.log(alias === facturaClases); // true

// ❌ La copia superficial crea otro objeto exterior, pero comparte los anidados.
const copiaSuperficial = { ...facturaClases, numero: "F-2026-0002" };
console.log(copiaSuperficial === facturaClases);                 // false: objetos distintos
console.log(copiaSuperficial.alumno === facturaClases.alumno); // true: ¡el alumno es compartido!

// ✅ structuredClone() copia también los objetos anidados.
const duplicado = structuredClone(facturaClases);
duplicado.numero = "F-2026-0002";
duplicado.clases = 1;
duplicado.alumno.email = "lucia.martin@example.com";
duplicado.expediente.profesor = "Eva Pitarch Pérez";

console.log(facturaClases.alumno.email);   // lucia@example.com: la original no cambia
console.log(duplicado.alumno.email); // lucia.martin@example.com

// Mostrar el duplicado en la página (#oferta).
pintarFicha("#oferta", `Factura ${duplicado.numero}`, {
  Cliente: duplicado.alumno.nombre,
  Email: duplicado.alumno.email,
  Concepto: duplicado.concepto,
  Clases: duplicado.clases,
  Profesor: duplicado.expediente.profesor,
  Importe: `${duplicado.clases * duplicado.precioPorHora} ${configuracion.moneda}`
});



// -----------------------------------------------------------------------------
// 1.3 · Métodos y this
// -----------------------------------------------------------------------------
const operaciones = {
  calcularBase() {
    if (this.expediente.incluyeExamen) {
      return (this.clases * this.precioPorHora) + this.expediente.tasaExamen;
    }
    return this.clases * this.precioPorHora;
  },
  calcularIva() {
    return this.calcularBase() * configuracion.iva;
  },
  calcularTotal() {
    return this.calcularBase() + this.calcularIva();
  }
};

// Asignamos los métodos a las dos facturas
facturaClases.calcularBase = operaciones.calcularBase;
facturaClases.calcularIva = operaciones.calcularIva;
facturaClases.calcularTotal = operaciones.calcularTotal;

duplicado.calcularBase = operaciones.calcularBase;
duplicado.calcularIva = operaciones.calcularIva;
duplicado.calcularTotal = operaciones.calcularTotal;

// Ejemplo: quito el examen en el duplicado para comprobar que no suma la tasa
duplicado.expediente.incluyeExamen = false;

console.log(facturaClases.calcularBase()); // 135 (3 × 35 + 30 de tasa)
console.log(duplicado.calcularBase());     // 35 (1 × 35 + 0 de tasa)

// Botón «Recalcular total»: añade una clase y vuelve a calcular.
const botonRecalcular = document.querySelector("#recalcular");

// ❌ botonRecalcular.addEventListener("click", facturaClases.calcularTotal);
// Falla porque al pasar el método suelto como callback, pierde su referencia al objeto facturaClases.
// Al hacer clic, el navegador ejecuta la función asignando `this` al botón HTML (<button id="recalcular">),
// y como el botón no tiene el método calcularBase(), lanza un TypeError: this.calcularBase is not a function.

// ✅ La función flecha ejecuta facturaClases.calcularTotal() manteniendo facturaClases como `this`.
botonRecalcular.addEventListener("click", () => {
  facturaClases.clases += 1;
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${facturaClases.calcularTotal()} ${configuracion.moneda}`);
});



// -----------------------------------------------------------------------------
// 1.4 · Encadenamiento opcional ?.
// Reto: mostrar la ficha aunque falten datos opcionales del cliente
// (dirección de envío o teléfono), con «Sin indicar» donde falte un dato.
// -----------------------------------------------------------------------------

// La factura principal no tiene dirección ni teléfono.
// console.log(facturaClases.cliente.direccion.ciudad); // ❌ TypeError: direccion es undefined
console.log(facturaClases.alumno.tutor?.nombre);                  // undefined
console.log(facturaClases.alumno.tutor?.nombre ?? "No necesita"); // No necesita

// Al duplicado le añadimos una dirección de envío (solo a la copia).
duplicado.alumno.tutor = { nombre: "Epifrasio Aznar García"};
console.log(duplicado.alumno.tutor?.nombre ?? "Sin indicar"); // Epifrasio Aznar García

// Métodos opcionales: solo se llaman si existen.
facturaClases.imprimirOnline?.(); // No existe: no se llama y no hay error.

pintarFacturas();


// -----------------------------------------------------------------------------
// 1.5 · Desestructuración
// Reto: sustituir el pintado repetido por una función reutilizable que extraiga
// de cada factura solo los datos que necesita.
// -----------------------------------------------------------------------------

// Desestructurar un objeto: se seleccionan las propiedades por su nombre.
const { numero, concepto } = facturaClases;
console.log(numero, concepto); // F-2026-0001 Clase práctica

// Renombrar y dar un valor predeterminado (solo se usa si el dato es undefined).
const { numero: numeroDuplicado, descuento = 0 } = duplicado;
console.log(numeroDuplicado, descuento); // F-2026-0002 0

// Exigencia de la autoescuela: desestructurar el objeto anidado expediente.
// permiso tiene valor predeterminado "B"; profesor se toma tal cual.
const { expediente: { permiso = "B", profesor } } = facturaClases;
console.log(permiso, profesor); // B Matías Soportujar Peláez

// Calcular los totales de una factura y devolverlos agrupados en un objeto.
function calcularTotales(unaFactura) {
  return {
    base: unaFactura.calcularBase(),
    iva: unaFactura.calcularIva(),
    total: unaFactura.calcularTotal()
  };
}

// Desestructurar parámetros: la función recibe dos objetos y extrae lo que necesita.
// - De la factura: sus datos simples y los objetos anidados emisor, alumno y expediente.
//   · emisor.nombre se renombra a nombreEmisor para no chocar con alumno.nombre.
//   · telefono (del alumno) tiene valor predeterminado "Sin indicar".
//   · permiso (del expediente) tiene valor predeterminado "B" (exigencia de la autoescuela).
// - Del segundo objeto: base, iva y total.
function pintarResumen(selector, {
  numero,
  fecha,
  concepto,
  clases,
  precioPorHora,
  emisor: { nombre: nombreEmisor, cif },
  alumno: { nombre, dni, email, telefono = "Sin indicar", tutor },
  expediente: { permiso = "B", profesor, incluyeExamen }
}, { base, iva, total }) {
  // Desestructurar un array: se selecciona por posición.
  // split("-") divide el texto en un array (lo veremos en 4.3): ["2026", "12", "02"]
  const [anio, mes, dia] = fecha.split("-");
  const { moneda } = configuracion;

  pintarFicha(selector, `Factura ${numero}`, {
    Fecha: `${dia}/${mes}/${anio}`,
    Autoescuela: `${nombreEmisor} (${cif})`,
    Alumno: `${nombre} (${dni})`,
    Email: email,
    Teléfono: telefono,
    "Tutor opcional": tutor?.nombre ?? "No necesita",
    Concepto: `${concepto} (Permiso ${permiso})`,
    Profesor: profesor,
    Clases: clases,
    "Precio/hora": `${precioPorHora} ${moneda}`,
    "Incluye examen": incluyeExamen ? "Sí" : "No",
    Base: `${base} ${moneda}`,
    IVA: `${iva} ${moneda}`,
    Total: `${total} ${moneda}`
  });
}

// Nueva versión de pintarFacturas(): la misma función pinta las dos fichas.
function pintarFacturas() {
  pintarResumen("#ficha-principal", facturaClases, calcularTotales(facturaClases));
  pintarResumen("#oferta", duplicado, calcularTotales(duplicado));
}

pintarFacturas();