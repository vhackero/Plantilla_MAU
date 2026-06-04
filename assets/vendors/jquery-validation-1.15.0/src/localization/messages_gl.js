/*
 * Translated default messages for the jQuery validation plugin.
 * Locale: GL (Galician; Galego)
 */
( function( $ ) {
	$.extend( $.validator.messages, {
		required: "Este campo é obrigatorio.",
		remote: "Por favor, cubre este campo.",
		email: "Por favor, escriba unha dirección de correo válida.",
		url: "Por favor, escriba unha URL válida.",
		date: "Por favor, escriba unha data válida.",
		dateISO: "Por favor, escriba unha data (ISO) válida.",
		number: "Por favor, escriba un número válido.",
		digits: "Por favor, escriba só díxitos.",
		creditcard: "Por favor, escriba un número de tarxeta válido.",
		equalTo: "Por favor, escriba o mesmo valor de novo.",
		extension: "Por favor, escriba un valor cunha extensión aceptada.",
		maxlength: $.validator.format( "Por favor, non escribas máis de {0} caracteres." ),
		minlength: $.validator.format( "Por favor, non escribas menos de {0} caracteres." ),
		rangelength: $.validator.format( "Por favor, escriba un valor entre {0} e {1} caracteres." ),
		range: $.validator.format( "Por favor, escriba un valor entre {0} e {1}." ),
		max: $.validator.format( "Por favor, escriba un valor menor ou igual a {0}." ),
		min: $.validator.format( "Por favor, escriba un valor maior ou igual a {0}." ),
		nifES: "Por favor, escriba un NIF válido.",
		nieES: "Por favor, escriba un NIE válido.",
		cifES: "Por favor, escriba un CIF válido."
	} );
}( jQuery ) );
