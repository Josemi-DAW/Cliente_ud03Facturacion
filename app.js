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
    profesor: "Juan Ángel Vílchez Serrano"
  },
  concepto: "Clase práctica",
  clases: 2,
  precioPorHora: 35,
  pagada: false,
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
console.log(copiaSuperficial.cliente === facturaClases.cliente); // true: ¡el cliente es compartido!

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