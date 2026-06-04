//Función para cambiar la hoja de estilos a "Alto contraste"
function cambiarArchivoCss(archivo) {
a = document.getElementById('cssArchivo').href=archivo;
localStorage.setItem("seleccion",a);
//localStorage.estilos=archivo;
}


        var fontSize = 1.1;
if (fontSize == 1.1){
     document.getElementById("restaurar").style.display = "none";
   
 }
 
        // funcion para aumentar la fuente
        function zoomIn() {
            fontSize += 0.1;
            document.body.style.fontSize = fontSize + "em";
            if (fontSize == 1.1){
     document.getElementById("restaurar").style.display = "none";

 }
else{
    document.getElementById("restaurar").style.display = "block";
   
} 
        }
 
        // funcion para disminuir la fuente
        function zoomOut() {
            fontSize -= 0.1;
            document.body.style.fontSize = fontSize + "em";
            if (fontSize == 1.1){
     document.getElementById("restaurar").style.display = "none";
   
 }
        }
//Cuando recarga la página se obtiene el valor que creo al presionar la opción de contraste
window.onload = function(){
    if(localStorage.getItem("seleccion") != null){
    document.getElementById('cssArchivo').href = localStorage.getItem("seleccion"); 
    }
}
