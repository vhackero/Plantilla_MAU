$(document).ready(function () {

    let touchEvent = 'ontouchstart' in window ? 'touchstart' : 'click';

    var useDbStorage = false;
    var sincronizaCliente = false;
    var inicializarLocal = false;
    var existeLocalStorage = false;
    var idCurso = 1849;
    var identificadorEjercicioFinalizado = null;
    var actividadesConPartes = true; // Para indicar que una actividad está compuesta de más de una pagina HTML (Parte), Sin Partes = U1_T1_A1.html ó Con Partes = U1_T1_A1_P1.html
    var cargarActividadesenModal = false; // Para cargar el contenido de las actividades en Modal // TODO Revisar funcionamiento en MEVyTv19
    //var deshabilitarActividad = false; // Para deshabilitar las actividades cuando ya se respondienron
    //var retroColorReactivo = false; // Para que retroalimente visualmente con colores verde y rojo para correcto e incorrecto
    //var retroColorRetroalimentacion = true; // Para que tome colores verde y rojo para correcto e incorrecto en retroalimentación o tomes colores del curso.
    //var disabledBtnFinalizar = false; //Para dejar habilitados los botones de finalizar actividad
    //var habilitarRetroActividad = true; //Para mantener siempre habilitada la retro de una actividad ya finalizada
    var ocultarPartesEnMenu = true; //Para ocultar las partes (páginas que contienen parte de una actividad) de la navegación del menú.
    //var alertaExito = "";
    var alertaError = "";
    //var animaciones = false; //para poner animaciones a los textos e imagenes del curso.
    //var esMayuscula = false; //para cambiar automaticamente la primera letra a mayuscula.

    if (typeof ambientePortable !== "undefined") { //Cuando está en moodle
        console.log('ambientePortable en moodle');
        console.log(ambientePortable);
        if (ambientePortable.estaEscuchando === true) {
            useDbStorage = true;
            inicializaCliente = $.portableStorage.inicializar(useDbStorage);
            sincronizaCliente = $.portableCliente.inicializarCliente();
            // console.log(' SincronizaCliente en local:' + sincronizaCliente);
            if (idCurso == datosPortable.courseid) {
                idCurso = datosPortable.courseid;
            } else {
                $.alert({
                    title: '¡ID de curso erróneo!',
                    content: 'El identificador del curso en Local es erróneo.',
                });
            }
        }
    }
    // Sin conexión al servidor
    if (typeof ambientePortable === "undefined" && !useDbStorage) { //doble verirficación
        // console.log('ambientePortable en local'+ambientePortable);
        var cveT = 'C' + idCurso + '_' + 'token';  // Validar y clonar a PE
        // console.log('cveT: '+cveT);

        var existeLocalStorage = localStorage.getItem(cveT); // Si existe es que ya se inicializó el ambiente local (lo que trae el archivo mvt ya está en LocalStorage
        // console.log('existeLocalStorage: '+existeLocalStorage);
        if (existeLocalStorage !== null){ // Extraer valores de localStorage
            var portableStr = JSON.parse(JSON.stringify(obtenerJsonDeLocalStorage()));
            // console.log('portableStr: ');
            // console.table(portableStr);
            // console.log('portableStr.length: ' + portableStr.length);

            if (portableStr.length >= 5) {
                for (var i = 0; i < portableStr.length; i++) {
                    var clave = Object.keys(portableStr[i])[0];
                    if (clave === cveT) {
                        inicializarLocal = true;
                        var strCrypTF = (portableStr[i])[clave];
                    }
                }
            }
        }

        // TODO Validar este prcedimeinto
        // if(localStorage.getItem(cveT)){
        //     inicializarLocal = true;
        //     var strCrypTF = localStorage.getItem(cveT);
        // }

        if (inicializarLocal) {
            // console.log('Dentro de inicializarLocal');
            if (localStorage.getItem('RFE')) {

                var strTFile = JSON.parse(CryptoJS.AES.decrypt(strCrypTF, localStorage.getItem('RFE'), {format: CryptoJSAesJson}).toString(CryptoJS.enc.Utf8));
                // console.log(strTFile)
                var indices = [];
                for (var i = 0; i < strTFile.length; i++) {
                    if (strTFile[i].toLowerCase() === ",") indices.push(i);
                }
                if (strTFile.length >= 11 && indices.length == 5 && strTFile.indexOf(idCurso) != -1) {
                    if (!localStorage.getItem(cveT)) {
                        localStorage.setItem(cveT, strCrypTF); // Agrega el token a LStorage
                    }
                    console.log('El token de educando es correcto.');
                } else {
                    $.alert({
                        title: '¡Token erróneo!',
                        content: 'El archivo que está intentando importar contiene un token de educando distinto al suyo.',
                    });
                }
            } else {
                getRFE('Inicializar');
            }
        } else {
            // @LCB 15-02-20222 se comenta código para adaptar plantilla UNADM
           /* $.alert({
                title: '¡Ambiente no inicializado!',
                content: 'El ambiente no ha sido inicializado. No podrá contestar las actividades del curso.<br><br>Por favor dé clic en el botón <strong>Importar Token</strong>, después seleccione el Token ({MI_RFE}.mvt), que le fue proporcionado al descargar la versión Portable del curso. <br><br>' +
                    'Si aún no cuenta con su Token, por favor acceder a la versión en línea y dar clic en el boton <strong>Descargar Token</strong>.',
            });*/
            // @LCB Termina
        }

    }
    function getRFE(ubicacion) {
        $.confirm({
            title: 'RFE del educando :: ' + ubicacion,
            content: '' +
                '<form action="" class="formName">' +
                '<div class="form-group">' +
                '<label>Por favor proporcionar su RFE</label>' +
                '<input type="text" placeholder="RFE" class="name form-control" required />' +
                '</div>' +
                '</form>',
            buttons: {
                formSubmit: {
                    text: 'Aceptar',
                    btnClass: 'btn-blue',
                    action: function () {
                        var patt = new RegExp("^[A-Z,Ñ,&]{3,4}[0-9]{2}[0-1][0-9][0-3][0-9][A-Z,0-9]?[A-Z,0-9]?[0-9,A-Z]?$");
                        var elRfe = this.$content.find('.name').val();
                        if (!elRfe || !elRfe.length == 13 || elRfe.trim().length != 13 || !patt.test(elRfe)) {
                            $.alert('Debe proporcionar su RFE de educando.');
                            return false;
                        } else {
                            localStorage.setItem('RFE', elRfe);
                        }
                    }
                }
            },
            onContentReady: function () {
                // bind to events
                var jc = this;
                this.$content.find('form').on('submit', function (e) {
                    // if the user submits the form by pressing enter in the field.
                    e.preventDefault();
                    jc.$$formSubmit.trigger(touchEvent); // reference the button and click it
                });
            }
        });
    }

    var switchStorage = {
        setItem: function (clave, valor) { //TODO buscar y actualizar valor y no concatenar
            return !useDbStorage ? localStorage.setItem(clave, valor) : $.portableStorage.setItem(clave, valor);
        },

        getItem: function (clave) {
            return !useDbStorage ? localStorage.getItem(clave) : $.portableStorage.getItem(clave);
        },

        getDatos: function (clave) { //TODO remove
            return !useDbStorage ? 'null' : $.portableStorage.getDatos(clave);
        },

        inicializar: function (clave) { //TODO remove
            localStorage.setItem(clave);
            return !useDbStorage ? localStorage.getItem(clave) : $.portableStorage.inicializar(clave);
        }
    };

    $("body").on(touchEvent, "#tercero", function (e) {
        var rtl = switchStorage.getItem('estaEscuchando');
        console.log('getItem');
        console.log(rtl);
    });

    $("body").on(touchEvent, "#cuarto", function (e) {
        var rtl = switchStorage.setItem('estaEscuchando', 'verdadero');
        console.log('setItem');
        console.log(rtl);
    });
    $("body").on(touchEvent, "#quinto", function (e) {
        var rtl = switchStorage.getDatos('portable');
        console.log('getDatos');
        console.log(rtl);
    });

//JSON PARA INDICAR EL NUMERO DE ACTIVIDADES QUE TENDRA CADA TEMA DE CADA UNIDAD
    const UNIDADES = {
        /*"U1": {
            "T1": {
                "A1": {
                    "P1": 4,
                    "P2": 2,
                    "P3": 7,
                    "P4": 4,
                    "P5": 3,
                },
                "A2": {
                    "P1": 0,
                    "P2": 1,
                    "P3": 4,
                    "P4": 3,
                },
                "A3": {
                    "P1": 3,
                    "P2": 2,
                    "P3": 2,
                    "P4": 0,
                    "P5": 3,
                    "P6": 2,
                },
                "A4": {
                    "P1": 1,
                    "P2": 1,
                    "P3": 3,
                    "P4": 0,
                    "P5": 1,
                    "P6": 0,
                },
            },
            "T2": {
                "A5": {
                    "P1": 1,
                    "P2": 1,
                    "P3": 2,
                    "P4": 2,
                },
                "A6": {
                    "P1": 3,
                    "P2": 2,
                    "P3": 0,
                    "P4": 7,
                    "P5": 4,
                    "P6": 3,
                },
                "A7": {
                    "P1": 1,
                    "P2": 2,
                    "P3": 1,
                    "P4": 3,
                },
                "A8": {
                    "P1": 2,
                    "P2": 4,
                },
            },
            "T3": {
                "A9": {
                    "P1": 1,
                    "P2": 3,
                    "P3": 2,
                },
                "A10": {
                    "P1": 1,
                    "P2": 1,
                    "P3": 3,
                    "P4": 2,
                    "P5": 1,
                },
                "A11": {
                    "P1": 3,
                    "P2": 1,
                    "P3": 0,
                    "P4": 2,
                },
                "A12": {
                    "P1": 1,
                    "P2": 1,
                    "P3": 6,
                    "P4": 1,
                },
            },
            "T4": {
                "A13": {
                    "P1": 2,
                    "P2": 1,
                    "P3": 3,
                    "P4": 1,
                    "P5": 3,
                },
                "A14": {
                    "P1": 0,
                    "P2": 2,
                    "P3": 1,
                    "P4": 4,
                },
                "A15": {
                    "P1": 4,
                    "P2": 2,
                    "P3": 1,
                },
                "A16": {
                    "P1": 4,
                    "P2": 1,
                    "P3": 1,
                    "P4": 3,
                    "P5": 6,
                    "P6": 6,
                    "P7": 2,
                },
            },
            "T5":0 //Evaluaciones
        },
        "U2": {
            "T1": {
                "A17": {
                    "P1": 1,
                    "P2": 3,
                    "P3": 1,
                    "P4": 1,
                    "P5": 4,
                },
                "A18": {
                    "P1": 3,
                    "P2": 3,
                    "P3": 1,
                },
                "A19": {
                    "P1": 0,
                    "P2": 1,
                    "P3": 2,
                    "P4": 1,
                },
                "A20": {
                    "P1": 3,
                    "P2": 3,
                    "P3": 1,
                    "P4": 2,
                },
            },
            "T2": {
                "A21": {
                    "P1": 0,
                    "P2": 1,
                    "P3": 3,
                    "P4": 2,
                    "P5": 3,
                },
                "A22": {
                    "P1": 1,
                    "P2": 3,
                    "P3": 1,
                    "P4": 0,
                    "P5": 1,
                },
                "A23": {
                    "P1": 2,
                    "P2": 1,
                    "P3": 0,
                    "P4": 1,
                },
                "A24": {
                    "P1": 1,
                    "P2": 1,
                    "P3": 6,
                    "P4": 4,
                    "P5": 4,
                    "P6": 1,
                },
            },
            "T3": {
                "A25": {
                    "P1": 2,
                    "P2": 1,
                },
                "A26": {
                    "P1": 3,
                    "P2": 4,
                    "P3": 2,
                    "P4": 2,
                    "P5": 2,
                },
                "A27": {
                    "P1": 0,
                    "P2": 2,
                    "P3": 3,
                    "P4": 4,
                },
                "A28": {
                    "P1": 3,
                    "P2": 3,
                    "P3": 3,
                    "P4": 0,
                },
            },
            "T4": {
                "A29": {
                    "P1": 8,
                    "P2": 3,
                },
                "A30": {
                    "P1": 1,
                    "P2": 1,
                    "P3": 4,
                    "P4": 2,
                },
                "A31": {
                    "P1": 4,
                    "P2": 1,
                    "P3": 1,
                    "P4": 1,
                },
                "A32": {
                    "P1": 2,
                    "P2": 2,
                    "P3": 0,
                    "P4": 0,
                },
            },
            "T5": 0 //Evaluaciones
        },
        "U3": {
            "T1": {
                "A33":{
                    "P1":4,
                    "P2":1,
                    "P3":3,
                    "P4":2,
                    "P5":1,
                },
                "A34":{
                    "P1":4,
                    "P2":3,
                    "P3":5,
                    "P4":3,
                },
                "A35":{
                    "P1":3,
                    "P2":3,
                    "P3":1,
                    "P4":6,
                    "P5":4,
                },
            },
            "T2": {
                "A36":{
                    "P1":5,
                    "P2":1,
                    "P3":3,
                    "P4":3,
                    "P5":1,
                },
                "A37":{
                    "P1":3,
                    "P2":2,
                    "P3":3,
                    "P4":5,
                    "P5":1,
                },
                "A38":{
                    "P1":6,
                    "P2":6,
                    "P3":1,
                },
                "A39":{
                    "P1":5,
                    "P2":1,
                    "P3":2,
                    "P4":1,
                },
            },
            "T3": {
                "A40":{
                    "P1":6,
                    "P2":3,
                    "P3":3,
                },
                "A41":{
                    "P1":1,
                    "P2":1,
                    "P3":4,
                    "P4":5,
                },
                "A42":{
                    "P1":1,
                    "P2":4,
                    "P3":4,
                },
                "A43":{
                    "P1":7,
                    "P2":2,
                    "P3":3,
                },
            },
            "T4": {
                "A44":{
                    "P1":2,
                    "P2":1,
                    "P3":2,
                    "P4":0,
                    "P5":1,
                },
                "A45":{
                    "P1":2,
                    "P2":3,
                    "P3":4,
                    "P4":1,
                },
                "A46":{
                    "P1":3,
                    "P2":0,
                    "P3":4,
                },
                "A47":{
                    "P1":3,
                    "P2":3,
                    "P3":1,
                },
            },
            "T5": 0 //Evaluaciones
        },
        "U4": {
            "T1": {
                "A48":{
                    "P1":2,
                    "P2":5,
                    "P3":2,
                },
                "A49":{
                    "P1":4,
                    "P2":8,
                    "P3":2,
                },
                "A50":{
                    "P1":2,
                    "P2":4,
                    "P3":5,
                    "P4":1,
                    "P5":0,
                },
                "A51":{
                    "P1":3,
                    "P2":6,
                    "P3":7,
                    "P4":4,
                },
            },
            "T2": {
                "A52":{
                    "P1":2,
                    "P2":3,
                    "P3":0,
                    "P4":3,
                },
                "A53":{
                    "P1":5,
                    "P2":1,
                    "P3":5,
                    "P4":3,
                    "P5":3,
                },
                "A54":{
                    "P1":3,
                    "P2":5,
                    "P3":1,
                    "P4":2,
                },
                "A55":{
                    "P1":1,
                    "P2":4,
                    "P3":2,
                    "P4":0,
                },
            },
            "T3": {
                "A56":{
                    "P1":4,
                    "P2":3,
                },
                "A57":{
                    "P1":4,
                    "P2":2,
                },
                "A58":{
                    "P1":4,
                    "P2":5,
                },
                "A59":{
                    "P1":3,
                    "P2":2,
                    "P3":2,
                },
            },
            "T5": 0 //Evaluaciones
        },*/
    };

    /*Objeto que contiene toda la funcionalidad para el modulo de MI CARPETA*/
    var miCarpeta = {

        refnombreAsesor: '#nombreAsesor',
        refnombreGrupo: '#nombreGrupo',
        refPorcentajeCurso: '#porcentaje-curso',
        refTabsUnidades: '#tabs-unidades',
        refProgUnidades: '#urlUnidad',
        refUrlUnidades: '#laURL',
        refConstancia: '#laConstancia',
        refContenidoTabsUnidades: '#contenido-tabs-unidades',
        refTotalActsFin: '#total-finalizadas',
        refTotalActs: '#total-actividades',

        obtenerEstatusActividades: function () {
            var cantActFinalizadas = 0;
            var cantTotalActividades = 0;
            var llave = '';
            var valor = '';
            for (let i = 0; i < localStorage.length; i++) {
                llave = localStorage.key(i);
                if (llave.indexOf("finalizada") != -1) {
                    valor = localStorage.getItem(localStorage.key(i));
                    if (valor === 'true') {
                        cantActFinalizadas++;
                    }
                    cantTotalActividades++;
                }
            }
            if (cantActFinalizadas == cantTotalActividades) { // TODO Finalizar curso en LOCAL
                console.log('Todas las actividades han sido terminadas')
                $.alert({
                    title: '¡Curso finalizado!',
                    content: 'Todas las actividades del curso han sido realizadas.',
                });
            }
            return {
                'totalActFin': cantActFinalizadas,
                'totalAct': cantTotalActividades
            }
        },
        pintarEstatusActividades: function () {
            var estatusActividades = this.obtenerEstatusActividades();
            $(this.refTotalActsFin).text(estatusActividades.totalActFin);
            $(this.refTotalActs).text(estatusActividades.totalAct);
        },
        obtenerPorcentajeUnidad: function (unidad) {
            var cantActFinalizadas = 0;
            var cantTotalActividades = 0;
            var llave = '';
            var valor = '';
            for (let i = 0; i < localStorage.length; i++) {
                llave = localStorage.key(i);
                if (llave.indexOf(unidad) != -1 && llave.indexOf("finalizada") != -1) {
                    valor = localStorage.getItem(localStorage.key(i));
                    if (valor === 'true') {
                        cantActFinalizadas++;
                    }
                    cantTotalActividades++;
                }
            }
            if (cantActFinalizadas > 0) {
                var porcentaje = cantActFinalizadas / cantTotalActividades * 100;
                var porcentajeEntero = Math.round(porcentaje);
                return porcentajeEntero;
            } else {
                return 0;
            }

        },

        pintarTabs: function () {
            var arregloTitulosTabs = this.obtenerTitulosTabs();
            var titulo = '';
            var idTitulo = '';
            var activarElemento = false;
            for (let indice = 0; indice < arregloTitulosTabs.length; indice++) {
                titulo = arregloTitulosTabs[indice];
                idTitulo = this.darFormatoDeId(titulo);
                activarElemento = indice === 0 ? true : false;
                this.pintarTab(titulo, idTitulo, activarElemento, indice + 1);
                this.pintarContenidoTab(titulo, idTitulo, activarElemento);
                this.agregarEventoClick(idTitulo);
            }
            this.cargaAutomaticaTab();
        },

        cargaAutomaticaTab: function () {
            var textoTab = $("#tabs-unidades a:first-child").children(":first").text();
            var referenciaDiv = $("#tabs-unidades a:first-child").attr("href");

            var arregloUrlsUnidades = this.obtenerUrlsUnidades();
            var url = '';
            var padre = '';

            var ruta = '';
            var textoEnArregloMenu = '';
            var esVistaConEvaluaciones = false;
            for (let indice = 0; indice < ARREGLO_JSON_MENU.length; indice++) {
                if (arregloUrlsUnidades[indice] !== undefined) {
                    url = arregloUrlsUnidades[indice];
                    padre = ARREGLO_JSON_MENU[indice].padre;
                }
                textoEnArregloMenu = ARREGLO_JSON_MENU[indice].padre;
                esVistaConEvaluaciones = ARREGLO_JSON_MENU[indice].evaluacion === 'true' ? true : false;
                if (textoTab === textoEnArregloMenu && esVistaConEvaluaciones === true) {
                    ruta = ARREGLO_JSON_MENU[indice].ruta;
                    break;
                }
            }
            $(referenciaDiv).load(ruta + " .contenedor-flex", function () {
                actualizarActividadesFinalizadas();
                actualizarActividadesHabilitadas();
                cargarRespuestasActividades(); // Agregado JPCP 030221
            });

            this.pintarUrlUnidad(url, textoEnArregloMenu);
            //console.log("En cargaAutomaticaTab ruta es: "+ruta+" y url es: "+url+" y textoEnArregloMenu es: "+textoEnArregloMenu);
        },

        agregarEventoClick: function (idTitulo) {
            $('body').on(touchEvent, "#tabs-unidades a[href='#" + idTitulo + "']", this.cargarContenidoEnTab);
        },

        cargarContenidoEnTab: function () {
            var textoTab = $(this).children(":first").text();
            var referenciaDiv = $(this).attr("href");

            var urlUnidades = [];
            for (let contador = 0; contador < ARREGLO_JSON_MENU.length; contador++) {
                if (ARREGLO_JSON_MENU[contador].progreso === 'true') {
                    urlUnidades[contador] = ARREGLO_JSON_MENU[contador].ruta;
                }
            }
            var url = '';
            var padre = '';

            var ruta = '';
            var textoEnArregloMenu = '';
            var esVistaConEvaluaciones = false;
            for (let indice = 0; indice < ARREGLO_JSON_MENU.length; indice++) {

                if (urlUnidades[indice] !== undefined) {
                    url = urlUnidades[indice];
                    padre = ARREGLO_JSON_MENU[indice].padre;
                }

                textoEnArregloMenu = ARREGLO_JSON_MENU[indice].padre;
                esVistaConEvaluaciones = ARREGLO_JSON_MENU[indice].evaluacion === 'true' ? true : false;
                if (textoTab === textoEnArregloMenu && esVistaConEvaluaciones === true) {
                    ruta = ARREGLO_JSON_MENU[indice].ruta;
                    break;
                }
            }
            $(referenciaDiv).load(ruta + " .contenedor-flex", function () {
                actualizarActividadesFinalizadas();
                actualizarActividadesHabilitadas();
                cargarRespuestasActividades();// Agregado JPCP 030221
            });


            $("#laURL").text("Ver progreso en actividades");
            $("#laURL").addClass("btn btn-primary");


            if (textoEnArregloMenu == 'Autoevaluación') {
                $("#laURL").text("");
                $("#laURL").removeClass();
                /*if (animaciones){
                    cargarAnimaciones();
                }*/
                actualizarActividadesFinalizadas();
                actualizarActividadesHabilitadas();
                cargarRespuestasActividades();// Agregado JPCP 030221
            }

            $("#laURL").on(touchEvent, function () {
                $("#contenido").load(url + " #contenido", function (responseTxt, statusTxt, xhr) {
                    /*if (animaciones){
                        cargarAnimaciones();
                    }*/
                    actualizarActividadesFinalizadas();
                    actualizarActividadesHabilitadas();
                    cargarRespuestasActividades();// Agregado JPCP 030221
                    cargarBreadcrumb(url);
                });
            });

            //console.log("En cargarContenidoEnTab ruta es: "+ruta+" y url es: "+url+" y textoEnArregloMenu es: "+textoEnArregloMenu);
        },
        pintarTab: function (titulo, idTitulo, activar, noUnidad) {
            var porcentaje = this.obtenerPorcentajeUnidad('U' + noUnidad);
            //console.log("titulo es: "+titulo+", idTitulo es: "+idTitulo+", activar es: "+activar+", noUnidad es: "+noUnidad+" y procentaje es:"+porcentaje);
            var li = {};
            var a = {};
            var span1 = {};
            var span2 = {};
            li = $("<li/>", {
                "class": activar === true ? 'active' : ''
            });
            a = $("<a/>", {
                "data-toggle": 'tab',
                "href": '#' + idTitulo
            });
            span1 = $("<span/>", {
                "text": titulo
            })
            span2 = $("<span/>", {
                "text": ' ' + porcentaje + '%'
            });

            $(a).append(span1);
            $(a).append(span2);
            $(li).append(a);
            $(this.refTabsUnidades).append(li);

            if (porcentaje === 100) {
                //$(a).css("background-color", "#28a745");
                $(a).css("background-image", "linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)");
                $(a).css("background-size", "1rem 1rem");
                $(a).css("background-color", "#bbdeaf");
                $(a).css("color", "#ffffff");
            } else if (porcentaje === 0) {
                //$(a).css("background-color", "#dc3545");
                $(a).css("background-image", "linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)");
                $(a).css("background-size", "1rem 1rem");
                $(a).css("background-color", "#efabb8");
                $(a).css("color", "#ffffff");
            } else {
                //$(a).css("background-color", "#ffc107");
                $(a).css("background-image", "linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)");
                $(a).css("background-size", "1rem 1rem");
                $(a).css("background-color", "#f9f3a8");
                $(a).css("color", "#ffffff");
            }

        },
        pintarUrlUnidad: function (url, textoEnArregloMenu) {

            $(this.refUrlUnidades).text("Ver progreso en actividades");
            $(this.refUrlUnidades).addClass("btn btn-primary");
            //$("#urlUnidad" ).on(touchEvent,function(){
            $("#laURL").on(touchEvent, function () {
                $("#contenido").load(url + " #contenido", function (responseTxt, statusTxt, xhr) {
                    /*if (animaciones){
                        cargarAnimaciones();
                    }*/
                    actualizarActividadesFinalizadas();
                    actualizarActividadesHabilitadas();
                    cargarRespuestasActividades();// Agregado JPCP 030221
                    cargarBreadcrumb(url);
                });
            });
        },
        pintarContenidoTab: function (titulo, idTitulo, activar) {
            var div = {};
            div = $("<div/>", {
                "id": idTitulo,
                "class": "tab-pane fade in " + (activar === true ? 'active' : ''),
                "text": titulo
            });
            $(this.refContenidoTabsUnidades).append(div);
        },
        darFormatoDeId: function (titulo) {
            return titulo.toLowerCase().normalize('NFKD').replace(/[^\w]/g, '');
        },
        obtenerUrlsUnidades: function () {
            var urlUnidades = [];
            for (let indice = 0; indice < ARREGLO_JSON_MENU.length; indice++) {
                if (ARREGLO_JSON_MENU[indice].progreso === 'true') {
                    urlUnidades[indice] = ARREGLO_JSON_MENU[indice].ruta;
                }
            }
            return urlUnidades;
        },
        obtenerTitulosTabs: function () {
            var titulosTabs = [];
            var contador = 0;
            for (let indice = 0; indice < ARREGLO_JSON_MENU.length; indice++) {
                if (ARREGLO_JSON_MENU[indice].padre !== '' && this.buscarTituloEnArreglo(ARREGLO_JSON_MENU[indice].padre, titulosTabs) === false) {
                    titulosTabs[contador++] = ARREGLO_JSON_MENU[indice].padre;
                }
            }
            return titulosTabs;
        },
        buscarTituloEnArreglo: function (titulo, arregloConTitulos) {
            for (let i = 0; i < arregloConTitulos.length; i++) {
                if (titulo === arregloConTitulos[i]) {
                    return true;
                }
            }
            return false;
        },
        pintarPorcentajeCurso: function () {
            $(this.refPorcentajeCurso).text(this.obtenerPorcentajeCurso() + "%");
            $(this.refnombreAsesor).text(nombreAsesor);
            $(this.refnombreGrupo).text(nombreGrupo);
            this.imprimirConstancia();
        },
        obtenerPorcentajeCurso: function () {
            var cantActFinalizadas = 0;
            var cantTotalActividades = 0;
            var llave = '';
            var valor = '';
            for (let i = 0; i < localStorage.length; i++) {
                llave = localStorage.key(i);
                if (llave.indexOf("finalizada") != -1) {
                    valor = localStorage.getItem(localStorage.key(i));
                    if (valor === 'true') {
                        cantActFinalizadas++;
                    }
                    cantTotalActividades++;
                }
            }
            if (cantActFinalizadas > 0) {
                var porcentaje = cantActFinalizadas / cantTotalActividades * 100;
                var porcentajeEntero = Math.round(porcentaje);
                return porcentajeEntero;
            } else {
                return 0;
            }

        },
        imprimirConstancia: function () {

            // console.log('useDbStorage: ' + useDbStorage);
            // console.log('datosPortable.concluded: ' + datosPortable.concluded);

            if (useDbStorage && datosPortable.concluded == 1) {
                // console.table(datosPortable);
                $(this.refConstancia).text("Imprimir constancia");
                $(this.refConstancia).addClass("btn btn-success");
            }
        }
    };

    //OBTENER NOMBRE DE USUARIO DEL LOCAL STORAGE DEL REDIRECT
    setTimeout(function(){
        $('#nombreUsuario').text(localStorage.getItem('nombreUser'));
        $('#idUser').text(localStorage.getItem('idUser'));
    },8000)
    /* if(inicializarLocal && localStorage.getItem('RFE')){ //Cuando esta en local e inicializado.
        $("#nombreUsuario").text(localStorage.getItem('RFE'));
    } else if(useDbStorage) { //Cuando esta en moodle
        $("#nombreUsuario").text(nombreUsuario);
    }else{
        $("#nombreUsuario").text("Alumno 1 de Prueba");
        $("#nombreUsuario").css("color", "#545454");
        //$("#nombreUsuario").css("background-color", "#f79786");

    } */
    $(document).on('click', '#sidebar .nav-list li a', function() {
        // Esperamos a que la nueva página cargue
        setTimeout(function() {
            var id = localStorage.getItem('idUser');
            if (id) {
                // Buscamos el elemento en la nueva página cargada
                $('#idUser').text(id);
                console.log("ID actualizado tras cambio de página");
            }
        }, 1000); // Un segundo de espera para asegurar que el contenido ya existe
    });
//ESTA CONSTANTE CAMBIA POR CADA CURSO QUE SE DESARROLLE C1_ ES PARA EL CURSO DE paraEmpezar, C2_ es para el curso de matematicas.
// Vhackero se debe tomar del ID de Moodle
    const PREFIJO_CURSO = "C" + idCurso + "_";

//Nombre para el archivo que tiene los  jsons de las respuestas NO INCLUIR EXTENSION
    const NOMBRE_ARCHIVO_RESPUESTAS = "respuestas";

//CONTEO REGRESIVO PARA ACTIVIDADES
    var tiempoActividad = 3;

//Variable global para detener el timeout en curso cuando se cierre el modal de actividades.
    var idTimeout;

    const RUTA_MENU_JSON = "assets/js/menu.json";
    const ARREGLO_JSON_MENU = obtenerArregloJsonMenu(RUTA_MENU_JSON);

    construirMenu();
    cargarElementosPorDefecto();
    cargarEstatusActividades();


    $("body").on(touchEvent, ".reiniciarCurso", function (e) {
        $.confirm({
            title: '¡Reiniciar curso!',
            content: 'Deseas continuar con el reinicio del curso.<br><br><strong></strong>',
            buttons: {
                Confirmar: function () {
                    $.alert('Reiniciando curso.');
                    localStorage.clear();
                    location.reload();
                },
                Cancelar: function () {
                    $.alert('Cancelando acción.');
                }
            }
        });
    });

    $("#BtnmodalEvaluaciones").on(touchEvent, function () {
        var direccion = $("#BtnmodalEvaluaciones").attr("data-dir") === 'anterior' ?  "data-prev" : "data-next";
        cargarElementosPorDefecto($("#BtnmodalEvaluaciones").attr(direccion));
    });

    $(".miCarpeta").on(touchEvent, function () {
        var ruta = "mi-carpeta/mi-carpeta.html";
        $("#contenido").load(ruta + " #contenido", function (responseTxt, statusTxt, xhr) {
            /*if (animaciones){
                cargarAnimaciones();
            }*/
            actualizarActividadesFinalizadas();
            actualizarActividadesHabilitadas();
            cargarRespuestasActividades();// Agregado JPCP 030221
            if (esModuloMiCarpeta(ruta)) {
                cargarModuloMiCarpeta();
            }
        });
    });

    $("body").on(touchEvent, "[data-id-evaluaciones]", function (e) {
        $("#contenido").load(ruta + " #contenido", function (responseTxt, statusTxt, xhr) {
            /*if (animaciones){
                cargarAnimaciones();
            }*/
            actualizarActividadesFinalizadas();
            actualizarActividadesHabilitadas();
            cargarRespuestasActividades(); // Agregado JPCP 030221
            if (esModuloMiCarpeta(ruta)) {
                cargarModuloMiCarpeta();
            }

        });
    });

    /*$("body").on(touchEvent, ".descargarRespuestas", function (e) {
        var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(obtenerJsonDeLocalStorage()));
        //TODO vhackero Validar si será necesrio obtener los datos de la BD
        var enlaceTemporal = document.createElement('a');
        enlaceTemporal.setAttribute("href", dataStr);
        enlaceTemporal.setAttribute("download", NOMBRE_ARCHIVO_RESPUESTAS + ".mvt"); // TODO verificar si lee la ext.
        document.body.appendChild(enlaceTemporal); // requerido para firefox
        enlaceTemporal.click();
        enlaceTemporal.remove();
    });*/

   /* $("body").on(touchEvent, "#importarRespuestas", function (e) {
        // alert("useDbStorage = "+useDbStorage+" RFE en LS = "+localStorage.getItem('RFE'));
        if (!useDbStorage && "RFE" in localStorage) { // JPCP Revisar funcionalidad o clonar de PE
            var rfeEducando = localStorage.getItem('RFE');
        }
        if (useDbStorage && datosPortable.rfe) {
            var rfeEducando = datosPortable.rfe;
        }
        if (rfeEducando) {
            var files = document.getElementById('seleccionarArchivo').files;
            if (files.length <= 0) {
                return false;
            }
            var contieneToken = false;
            var fr = new FileReader();
            fr.readAsText(files.item(0));
            fr.onload = function (e) {
                var arregloJson = JSON.parse(e.target.result);
                var cveT = 'C' + idCurso + '_' + 'token';
                // console.log("Empieza análisis  de la evidencia: "+ arregloJson);
                for (var i = 0; i < arregloJson.length; i++) {
                    var clave = Object.keys(arregloJson[i])[0];
                    if (clave === cveT) { // Busca el item token con id del curso
                        // console.log('encontró el token en el File');
                        contieneToken = true;
                        var strTF = (arregloJson[i])[clave];
                        break;
                    }
                }

                if (contieneToken) {
                    var tFile = JSON.parse(CryptoJS.AES.decrypt(strTF.toString(), rfeEducando.toString(), {format: CryptoJSAesJson}).toString(CryptoJS.enc.Utf8));
                    // console.log('tFile: ' + tFile);
                } else {
                    $.alert({
                        title: '¡Archivo erróneo!',
                        content: 'El archivo que está intentando importar no contiene un token de educando.',
                    });
                    return;
                }

                if (!useDbStorage) {
                    var indices = [];
                    for (var i = 0; i < tFile.length; i++) {
                        if (tFile[i].toLowerCase() === ",") indices.push(i);
                    }
                    if (tFile.length >= 11 && indices.length == 5 && tFile.indexOf(idCurso) != -1) {
                        var tLocal = tFile;
                    }
                } else {
                    var tLocal = tBd;
                }
                // console.log('tLocal = ' + tLocal);
                if (tLocal === tFile) {
                    // console.log('El token de educando es correcto.');
                    var rfeTmp = localStorage.getItem('RFE') ? localStorage.getItem('RFE') : '';
                    localStorage.clear();
                    if (!useDbStorage) {
                        localStorage.setItem('RFE',rfeTmp);
                    }
                    for (var i = 0; i < arregloJson.length; i++) {
                        var clave = Object.keys(arregloJson[i])[0];
                        var valor = (arregloJson[i])[clave]; // TODO vhackero aquí se debería desencriptar
                        localStorage.setItem(clave, valor); // vhackero NO se implementa el Swith porque se enviarán a BD en conjunto....
                    }

                   /!* if (useDbStorage) {
                        $.portableCliente.sincronizaLS('importarRespuestas - desde Archivo .mvt :: importarPortable', 'importarPortable');
                        $.alert({
                            title: '¡Importación exitosa!',
                            content: ' La importación del archivo .mvt fue exitosa para el educando: <strong>' + datosPortable.rfe + '</strong>' ,
                        });
                    } else {
                        $.alert({
                            title: '¡Importación exitosa!',
                            content: ' La importación del archivo .mvt fue exitosa para el educando: <strong>' + rfeTmp + '</strong>' ,
                        });
                    }*!/
                    location.reload(); //TODO 2021 revisar
                } else {
                    $.alert({
                        title: '¡Token erróneo!',
                        content: '<strong>' + datosPortable.rfe + '</strong> El archivo que está intentando importar contiene un token de educando distinto al suyo.',
                    });
                }
            }
        }
    });*/

    /*$("body").on("change", "#seleccionarArchivo", function (e) {
        $("#nombreArchivoAjuntar").text(e.target.files[0].name);
    });*/

    /*NUEVA FUNCIONALIDAD MODAL IMPORTAR RESPUESTAS*/
   /* $("body").on(touchEvent, ".btnModalImpResp", function (e) {
        getRFE("importar");
        $('#modalImpResp').modal({
            show: true
        });
    });*/

    function obtenerJsonDeLocalStorage() {
        var arregloJson = [];
        for (var i = 0; i < localStorage.length; i++) {
            if (localStorage.key(i) !== 'C' + idCurso + '_' + "referencia") {
                var key = localStorage.key(i);
                var value = localStorage.getItem(key);
                var json = {};
                json[key] = value; // TODO vhackero aquí se podría encrptar
                arregloJson.push(json);
            }
        }
        return arregloJson;
    }

//Valida minimo de caracteres
    function minCaracter(msjMin, str, ids) {
        var valmc = 0;
        min = parseInt(msjMin);
        if (str.length < min) {
            return valmc = 1; //ids.setCustomValidity("Ingrese al menos " + min + " caracteres");
        }
    }

//Validar tipo de caracter
    function tipoLetra(dataType, str) {
        var valms = 0;
        if (dataType === "texto") { //Solo para inputs que tengan data-type texto
            if (!str.match(/^[a-zA-Z\s\u00f1\u00d1\u00E0-\u00FC ,.¿?]*$/) && str.match(/^[0-9]/)) { //Entra si hay numeros y despues letras
                return valms = 1; // = setCustomValidity("Ingrese solo letras");
            }
            if (!str.match(/^[a-zA-Z\s\u00f1\u00d1\u00E0-\u00FC ,.¿?]*$/) && !str.match(/^[0-9]/)) { //Entra si hay letras y despues numeros
                return valms = 1; // = setCustomValidity("Ingrese solo letras");

            }
            if (!str.match(/^\S/)) { //Entra si solo hay espacios
                return valms = 1; // = setCustomValidity("Ingrese solo letras");

            }
        } else if (dataType === "numero") { //Solo para inputs que tengan data-type texto
            if (str.match(/^[a-zA-Z\s]/) && !str.match(/^[0-9]*$/)) { //Entra si hay numeros y despues letras
                return valms = 2; //setCustomValidity("Ingrese solo números");

            }
            if (!str.match(/^[a-zA-Z\s]/) && !str.match(/^[0-9]*$/)) { //Entra si hay letras y despues numeros
                return valms = 2; //setCustomValidity("Ingrese solo números");

            }
            if (!str.match(/^\S/)) { //Entra si solo hay espacios
                return valms = 2; //setCustomValidity("Ingrese solo números");

            }
        } else if (dataType === "mixto") { //Solo para inputs que tengan data-type mixto
            if (str.match(/^\W{2,20}/)) { //Entra si hay caracteres repetidos
                return valms = 3; //setCustomValidity("Caracteres repetidos en secuencia");

            }
            /*
            if (str.match(/^[0-9a-zA-Z\s]/) && str.match(/^\W{2,20}$/)) { //Entra si hay caracteres repetidos
              return valms = 3; //setCustomValidity("Caracteres repetidos en secuencia 2");

            }*/
            if (!str.match(/^\S/) && !str.match(/^[0-9a-zA-Z\s]/)) { //Entra si hay caracteres repetidos
                return valms = 3; //setCustomValidity("Caracteres repetidos en secuencia 3");

            }
        }
    }

//Primer caracter en mayiscula
    /*function MaysPrimera(str) {
        if (esMayuscula){
            var str2 = str.charAt(0).toUpperCase() + str.slice(1);
        }else{
            var str2 = str;
        }
        return str2;
    }*/

    $("body").on("keydown", function (e) {
        var input = $(":input[type='text']");
        var txt = document.querySelectorAll("textarea");
        var mensaje = "";
        var max;
        if (input.length != 0 || txt.length != 0) {

            for (var i = 0; i < input.length; i++) {
                var valmax = $("input[id='" + $(input[i]).attr("id") + "']").attr("maxlength");
                max = parseInt(valmax);
                if (input[i].value.length == max) {
                    max = max - 1;
                    input[i].setCustomValidity("Ingrese máximo " + max + " caracteres");
                    $(input[i]).on("input", function () {
                        this.setCustomValidity("");
                    });
                    break;
                }
                var str = input[i].value;
                //var str2 = MaysPrimera(str);
                input[i].value = str2;
            }
            for (var j = 0; j < txt.length; j++) {
                var valmax = $("textarea[id='" + $(txt[j]).attr("id") + "']").attr("maxlength");
                max = parseInt(valmax);
                //  console.log("val max textarea "+max);
                if (txt[j].value.length === max) {
                    max = max - 1;
                    txt[j].setCustomValidity("Ingrese máximo " + max + " caracteres");

                    break;
                }
                var str = txt[j].value;
                //var str2 = MaysPrimera(str);
                txt[j].value = str2;
            }
        }
    });

    function construirMenu() {
        var contenedorMenu = $("#contenedorMenu");
        $.each(ARREGLO_JSON_MENU, function (claveElementoMenu, elementoMenu) {
            crearElementoMenu(elementoMenu, contenedorMenu);
        });
    }

    function crearElementoMenu(elementoMenu, contenedorMenu) {
        if (elementoMenu.padre === "") {
            crearPadreSinHijos(elementoMenu, contenedorMenu);
        } else if (existePadreEnMenu(elementoMenu.padre)) {
            agregarHijoAPadre(elementoMenu);
        } else {
            crearPadre(elementoMenu.padre, contenedorMenu);
            agregarHijoAPadre(elementoMenu);
        }
    }

    function obtenerArregloJsonMenu(ruta) {
        var jsonSalida;
        $.ajax({
            dataType: "json",
            url: ruta,
            async: false,
            success: function (jsonEntrada) {
                jsonSalida = jsonEntrada;
            }
        });
        return jsonSalida;
    }

    /*Guarda la opcion del menu en LocalStorage */
    function guardarOpcionDeMenuEnStorage(referencia) {
        switchStorage.setItem(PREFIJO_CURSO + "referencia", referencia);
    }

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    $("body").on(touchEvent, function (e) {
        for (var j = 0; j < idCheck.length; j++) {
            var checkbox = idCheck[j];
            var idfor = $('input[id=' + checkbox + ']').attr("for");
            if ($('input[id=' + checkbox + ']').prop('checked')) {
                $('input[id=' + idfor + ']').removeAttr("disabled");
                $('textarea[id=' + idfor + ']').removeAttr("disabled");
                $(".btn-finalizar").prop("disabled", false);
            } else if (!$('input[id=' + checkbox + ']').prop('checked')) {
                $('input[id=' + idfor + ']').attr("disabled", "");
                $('textarea[id=' + idfor + ']').attr("disabled", "");
            }
        }
    });
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    /* Evento que se ejecuta cuando se da click en alguna opcion del sidebar o footer*/
    $("body").on(touchEvent, "a.btnNavegacion", function (e) {
        // e.preventDefault();
        var direccion =  $(this).attr("class").split(' ')[0] !== 'btnNavegacion' ? $(this).attr("class").split(' ')[0]  : null;
        var referencia = $(this).attr("href");
        console.log("en a.btnNavegacion referencia = "+referencia);
        if ($.trim(referencia) !== "#") {
            /*Se cargan los elementos dinamicos a partir de la seleccion en el sidebar
            o en la navegacion del footer*/
            seleccionarEnMenu(referencia);
            cargarContenido(referencia);
            cargarBreadcrumb(referencia);
            cargarNavegacionFooter(referencia,direccion);
            guardarOpcionDeMenuEnStorage(referencia);
        }
    });

    /*Aplicar color al elemento activo en el menu con base en la seleccion del sidebar o
    la navegacion del footer*/

    /*Los elementos que tengan la clase "activo" se pintan con otro color*/
    function seleccionarEnMenu(referencia) {
        /*Se remueven las clases que hacen que se pinten los elementos y se abran los submenus*/
        var contenedorMenu = $("#contenedorMenu");
        contenedorMenu.find("a.activo").removeClass("activo");
        contenedorMenu.find("li").removeClass("open");
        contenedorMenu.find("ul.submenu").removeClass("activo").css("display", "none");
        /*Buscamos el href enviado como referencia en la lista de opciones de navegacion
        del menu. Una vez que se encuentra su posicion en el menu, obtenemos al submenu y al padre
        para agregarles los estilos necesarios que hagan que se seleccionen tanto el padre como el hijo,
        y ademas, que tambien se abran los submenus.
        */
        var posicionEnMenuParte = null;
        if(ocultarPartesEnMenu){ // Partes, refiere a la división de una actividad en disntintas paginas, cada pagina es una "parte" de la actividad.
            if(referencia.indexOf("_P") != -1) { // JPCP para modificación del menú
                var posInicial = referencia.indexOf("_P");
                var newRefencia = referencia.substring(0,posInicial);
                newRefencia =newRefencia+".html";
                posicionEnMenuParte = buscarPosicionMenu(newRefencia);
            }
        }
        var posicionEnMenu = (posicionEnMenuParte != null) ?  posicionEnMenuParte : buscarPosicionMenu(referencia);
        var listaOpcionesDelMenu = $("#contenedorMenu").find("a.btnNavegacion");
        var opcionSeleccionada = $(listaOpcionesDelMenu[posicionEnMenu]);
        var contenedorSubmenu = opcionSeleccionada.parent().parent();
        var padreOpcionSeleccionada = $(listaOpcionesDelMenu[posicionEnMenu]).parent().parent().parent();

        opcionSeleccionada.addClass("activo");
        padreOpcionSeleccionada.addClass("open").children().eq(0).addClass("activo");
        contenedorSubmenu.length ? contenedorSubmenu.css("display", "block") : contenedorSubmenu.css("display", "none");
    }

    // Función para posicionar al inicio de las actividades al dar clic en el botón siguiente o anterior
    function scrollTop() {
        $('html, body').animate({scrollTop:0}, 'slow');
    }

    /*Se toma como referencia el valor del href recibido y con base en el se hace una busqueda
     en el arreglo de objetos del menu. Una vez que se encuentra, se toma el href del objeto anterior y siguiente.
     */

// Inicia función para cargar navegación siguiente
function cargarNavegacionFooter(puntoDeReferencia, direccion = null) {
    cargarNavegacion(puntoDeReferencia,direccion);
}

function cargarNavegacion(puntoDeReferencia, direccion=null) {
    var posicionEnMenu = buscarPosicionMenu(puntoDeReferencia);
    var objAnterior = obtenerNavegacionAnterior(posicionEnMenu);
    var objActual = obtenerNavegacionActual(posicionEnMenu);
    var objSiguiente = obtenerNavegacionSiguiente(posicionEnMenu);
    var posSiguiente = posicionEnMenu+1;
    var posAnterior = posicionEnMenu-1;


    // console.log("posAnterior: "+posAnterior);
    // console.log("posicionEnMenu(Actual): "+posicionEnMenu);
    // console.log("posSiguiente: "+posSiguiente);
    //
    // console.log("puntoDeReferencia: "+puntoDeReferencia);
    //
    // console.log(objAnterior);
    // console.log(objActual);
    // console.log(objSiguiente);
    // console.info("objAnterior.evaluacion: "+objAnterior.evaluacion);
    // console.info("objActual.evaluacion: "+objActual.evaluacion);
    // console.info("objSiguiente.evaluacion: "+objSiguiente.evaluacion);
    // console.info("idevaluacion anterior: "+objAnterior.idevaluacion);
    // console.info("idevaluacion siguiente: "+objSiguiente.idevaluacion);
	
    if(objActual.evaluacion == "modalEvaluaciones"){
		
        $("#btnSiguiente").attr("href", "#");
        $("#btnSiguiente").attr("onclick", "javascript:if(typeof Curso_verEvaluacion === 'function') { "+objSiguiente.ruta+" } ");
        $("#btnSiguiente").attr("data-toggle", "modal");
        $("#btnSiguiente").attr("data-target", "#modalEvaluaciones");

        $("#btnAnterior").attr("href", "#");
        $("#btnAnterior").attr("onclick", "javascript:if(typeof Curso_verEvaluacion === 'function') { "+objSiguiente.ruta+" } ");
        $("#btnAnterior").attr("data-toggle", "modal");
        $("#btnAnterior").attr("data-target", "#modalEvaluaciones");

        $("#BtnmodalEvaluaciones").attr("data-next", posSiguiente);
        $("#BtnmodalEvaluaciones").attr("data-prev", posAnterior);
        $("#BtnmodalEvaluaciones").attr("data-dir", direccion);
    } else {
		$("#btnSiguiente").attr("href", objSiguiente.ruta);
        $("#btnSiguiente").attr("onclick","return false;");
        $("#btnSiguiente").removeAttr("data-toggle");
        $("#btnSiguiente").removeAttr("data-target");

        $("#btnAnterior").attr("href", objAnterior.ruta);
        $("#btnAnterior").attr("onclick","return false;");
        $("#btnAnterior").removeAttr("data-toggle");
        $("#btnAnterior").removeAttr("data-target");

        $("#BtnmodalEvaluaciones").removeAttr("data-next");
        $("#BtnmodalEvaluaciones").removeAttr("data-prev");
        $("#BtnmodalEvaluaciones").removeAttr("data-dir");
		
		console.log("La pagina actual es:"+objActual.tituloLargo);
		console.log("EL ID ACTUAL ES:"+objActual.idevaluacion)
		console.log("EL ID SIGUIENTE ES:"+objSiguiente.idevaluacion)
		if((objSiguiente.evaluacion == "modalEvaluaciones" )&&(objSiguiente.idevaluacion != undefined)){
			console.info("LA SIGUIENTE PAGINA ES EN LA QUE SE VA A CARAGR EL IFRAME")
		document.getElementById('modalEvaluaciones').querySelector("iframe").src = "/mod/quiz/view.php?id="+objSiguiente.idevaluacion;
        $("#btnSiguiente").attr("href", "#");
        $("#btnSiguiente").attr("data-toggle", "modal");
		$("#btnSiguiente").attr("onclick","showModalEvaluaciones()");

       	$("#BtnmodalEvaluaciones").attr("data-next", posSiguiente+1);
        $("#BtnmodalEvaluaciones").attr("data-prev", posAnterior+1);
        $("#BtnmodalEvaluaciones").attr("data-dir", direccion);
        
        document.getElementById('modalEvaluaciones').querySelector("iframe").onload = function (){ocultaElemento();}
		
		}
		if((objAnterior.evaluacion == "modalEvaluaciones" )&&(objAnterior.idevaluacion != undefined)){
			console.info("cargará el iframe con id"+objAnterior.idevaluacion)
		document.getElementById('modalEvaluaciones').querySelector("iframe").src = "/mod/quiz/view.php?id="+objAnterior.idevaluacion;
        $("#btnAnterior").attr("href", "#");
        $("#btnAnterior").attr("data-toggle", "modal");
		$("#btnAnterior").attr("onclick","showModalEvaluaciones()");

       	$("#BtnmodalEvaluaciones").attr("data-next", posSiguiente-1);
        $("#BtnmodalEvaluaciones").attr("data-prev", posAnterior-1);
        $("#BtnmodalEvaluaciones").attr("data-dir", direccion);
        
        document.getElementById('modalEvaluaciones').querySelector("iframe").onload = function (){ocultaElemento();}
		
		}
    }
	
	
		
    $("#txtSiguiente").text(objSiguiente.tituloLargo);
    $("#txtAnterior").text(objAnterior.tituloLargo);
	
	if(objActual.tituloLargo == "Evaluación final"){
		console.info("Es la ultima pagina el iframe que cargar es "+objActual.idevaluacion);
		console.info("Donde regresara el boton de anterior "+objAnterior.ruta);
		document.getElementById('modalEvaluaciones').querySelector("iframe").src = "/mod/quiz/view.php?id="+objActual.idevaluacion;
		 $("#btnSiguiente").attr("href", "#");
        $("#btnSiguiente").attr("data-toggle", "modal");
		$("#btnSiguiente").attr("onclick","showModalEvaluaciones()");
		$("#txtSiguiente").text(objActual.tituloLargo);
		
		$("#btnAnterior").attr("href", "#");
        $("#btnAnterior").attr("onclick", "javascript:if(typeof Curso_verEvaluacion === 'function') { "+objAnterior.ruta+" } ");
        $("#btnAnterior").attr("data-toggle", "modal");
        $("#btnAnterior").attr("data-target", "#modalEvaluaciones");
		
		/*$("#BtnmodalEvaluaciones").attr("data-next", posSiguiente-3);
        $("#BtnmodalEvaluaciones").attr("data-prev", posAnterior-3);
        $("#BtnmodalEvaluaciones").attr("data-dir", direccion);*/
		
		$("#BtnmodalEvaluaciones").removeAttr("data-next");
        $("#BtnmodalEvaluaciones").removeAttr("data-prev");
        $("#BtnmodalEvaluaciones").removeAttr("data-dir");
		
		
	}
}

    function obtenerNavegacionActual(posicionEnMenu) {
        var obj = {
            "tituloLargo": "",
            "ruta": "#"
        };
        if (posicionEnMenu > 0) {
            obj.tituloLargo = ARREGLO_JSON_MENU[posicionEnMenu].tituloLargo;
            obj.ruta = ARREGLO_JSON_MENU[posicionEnMenu].ruta;
            obj.evaluacion = ARREGLO_JSON_MENU[posicionEnMenu].evaluacion;
            obj.idevaluacion = ARREGLO_JSON_MENU[posicionEnMenu].idevaluacion;
            return obj;
        } else {
            return obj;
        }

    }

    function obtenerNavegacionAnterior(posicionEnMenu) {
        var obj = {
            "tituloLargo": "",
            "ruta": "#"
        };
        if (posicionEnMenu > 0) {
            obj.tituloLargo = ARREGLO_JSON_MENU[posicionEnMenu - 1].tituloLargo;
            obj.ruta = ARREGLO_JSON_MENU[posicionEnMenu - 1].ruta;
            obj.evaluacion = ARREGLO_JSON_MENU[posicionEnMenu - 1].evaluacion;
            obj.idevaluacion = ARREGLO_JSON_MENU[posicionEnMenu - 1].idevaluacion;
            return obj;
        } else {
            return obj;
        }

    }

    function obtenerNavegacionSiguiente(posicionEnMenu) {
        var obj = {
            "tituloLargo": "",
            "ruta": "#"
        };
        if (posicionEnMenu < ARREGLO_JSON_MENU.length - 1) {
            obj.tituloLargo = ARREGLO_JSON_MENU[posicionEnMenu + 1].tituloLargo;
            obj.ruta = ARREGLO_JSON_MENU[posicionEnMenu + 1].ruta;
            obj.evaluacion = ARREGLO_JSON_MENU[posicionEnMenu + 1].evaluacion;
            obj.idevaluacion = ARREGLO_JSON_MENU[posicionEnMenu + 1].idevaluacion;
            return obj;
        } else {
            return obj;
        }
    }

    function buscarPosicionMenu(valor) {
        var posicion = -1;
        $.each(ARREGLO_JSON_MENU, function (contador, objMenu) {
            if ($.trim(valor) === $.trim(objMenu.ruta)) {
                posicion = contador;
                return true;
            }
        });
        return posicion;
    }

    function cargarBreadcrumb(puntoDeReferencia) {
        var posicionEnMenu = buscarPosicionMenu(puntoDeReferencia);
        var textoPadre = ARREGLO_JSON_MENU[posicionEnMenu].padre;
        var textoHijo = ARREGLO_JSON_MENU[posicionEnMenu].titulo;
        $("#primerTituloBread").text(textoPadre);
        $("#segundoTituloBread").text(textoHijo);
    }




///////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    function cargarContenido(ruta) {
        $("#contenido").load("./"+ruta + " #contenido", function (e) {
            /*if (animaciones){
                cargarAnimaciones();
            }*/
            actualizarActividadesFinalizadas();
            actualizarActividadesHabilitadas();
            cargarRespuestasActividades();// Agregado JPCP 030221
            if (esModuloMiCarpeta(ruta)) {
                cargarModuloMiCarpeta();
            }
        });
        scrollTop();
    }

    /*INTERACTIVIDAD: */
    /*function cargarAnimaciones() {
        if (animaciones) {
            $('.tituloPagina').addClass('animated fadeInRight');
            $('#contenido p').addClass('animated zoomInLeft');
            $('.efecto-animate-bullet').addClass('animated bounceInUp');
            $('#contenido img').addClass('animated shake');
        }
    }*/

    /*Valida si el modulo que se cargara es el de Mi Carpeta*/
    function esModuloMiCarpeta(ruta) {
        return ruta.indexOf("mi-carpeta") != -1;
    }

    function cargarModuloMiCarpeta() {
        miCarpeta.pintarPorcentajeCurso();
        miCarpeta.pintarTabs();
        miCarpeta.pintarEstatusActividades();
    }

    function actualizarBarraProgreso(totalEjercicios,totalFinalizados) {
        var debug = false;
        var totalActividades = $(".contenedor-actividad").length;
        if(debug) console.log('totalActividades= '+totalActividades);
        var totalActividadesFinalizadas = $(".contenedor-actividad[data-actividad-finalizada='true']").length;
        if(debug) console.log('totalEjercicios= '+totalEjercicios+', totalFinalizados= '+totalFinalizados);
        // var porcentaje = totalActividadesFinalizadas / totalActividades * 100; // De la versión anterior MEVyT19
        var porcentaje = totalFinalizados / totalEjercicios * 100;

        // if (totalActividadesFinalizadas > 0) {  // De la versión anterior MEVyT19
        if (totalFinalizados > 0) {
            var valorEntero = Math.round(porcentaje);
            $("#barraProgreso").attr("style", "width:" + valorEntero + "%");
            $("#numeroProgreso").text(valorEntero + "%");
        }

    }

    function actualizarActividadesFinalizadas() {
        var debug = false;
        var totalEjercicios = 0
        var totalFinalizados = 0
        $(".contenedor-actividad").each(function (index, element) { // CUandoi entra a una pagiuna con barra de vances (cartas)
            var idActividad = $(element).attr("id");
            var esParte = idActividad.indexOf("_P");
            var res = idActividad.replace(/\_/g, '.');
            var actividadPartes = eval('UNIDADES.' + res);
            if(debug) console.log('En actualizarActividadesFinalizadas, actividadPartes= '+actividadPartes)
            if(debug) console.log(actividadPartes);

            if (esParte >= 1) { //Es parte -> Mosaico de actividades
                var ejerciciosFinalizadosporParte = 0;
                for (i = 1; i <= actividadPartes; i++) { // Por cada Parte _P
                    var estatusEjercicio = localStorage.getItem(PREFIJO_CURSO + idActividad + "_E" + i + "_finalizada");
                    if (estatusEjercicio == "true") {
                        ejerciciosFinalizadosporParte++;
                    }
                }
                if (ejerciciosFinalizadosporParte == actividadPartes) {
                    $(element).attr("data-actividad-finalizada", true);
                }
                totalEjercicios = totalEjercicios + actividadPartes;
                totalFinalizados = totalFinalizados + ejerciciosFinalizadosporParte;
            } else { // Es actividad  -> Mosaico de avances
                var totalElementos = (typeof actividadPartes === 'object' && actividadPartes !== null) ? Object.keys(actividadPartes).length : actividadPartes;
                if(debug) console.log('Entrando a avances... cuando totalElementos = ' + totalElementos);
                var partesFinalizadosporActividad = 0;
                var ejerciciosFinalizados = 0;
                var ejercicios =  eval('UNIDADES.' + res);
                if(debug) console.log("ejercicios = "+ejercicios);
                for (i = 1; i <= totalElementos; i++) { // Por el total de elementos
                    if(actividadesConPartes){
                        var ejerciciosParte =  eval('UNIDADES.' + res + '.P' + i);
                        var ejerciciosFinalizadosporParte = 0;
                        for (j = 1; j <= ejerciciosParte; j++) { // Por el total de elementos
                            var estatusEjercicio = localStorage.getItem(PREFIJO_CURSO + idActividad + "_P" + i + "_E" + j + "_finalizada");
                            if (estatusEjercicio == "true") {
                                ejerciciosFinalizadosporParte++;
                            }
                        }
                        if (ejerciciosFinalizadosporParte == ejerciciosParte) {
                            partesFinalizadosporActividad++;
                        }
                        totalEjercicios = totalEjercicios + ejerciciosParte;
                        totalFinalizados = totalFinalizados + ejerciciosFinalizadosporParte;
                    } else {
                        var estatusEjercicio = localStorage.getItem(PREFIJO_CURSO + idActividad + "_E" + i + "_finalizada");
                        if(debug) console.log("estatusEjercicio de "+PREFIJO_CURSO + idActividad + "_E" + i + "_finalizada"+" es "+estatusEjercicio);
                        if (estatusEjercicio == "true") {
                            ejerciciosFinalizados++;
                            if(debug) console.log("ejerciciosFinalizados= "+ejerciciosFinalizados);
                        }
                    }
                }
                if(!actividadesConPartes){
                    totalEjercicios = totalEjercicios + ejercicios;
                    totalFinalizados = totalFinalizados + ejerciciosFinalizados;
                }
                if(debug) console.log("totalEjercicios= "+totalEjercicios+" totalFinalizados= "+totalFinalizados);
                if (partesFinalizadosporActividad == totalElementos || ejerciciosFinalizados == totalElementos) {
                    $(element).attr("data-actividad-finalizada", true);
                }
            }

        });
        if ($(".contenedor-actividad").length) {
            actualizarBarraProgreso(totalEjercicios, totalFinalizados);
        }

        $("#frmActividad button[type='submit']").each(function (index, element) { // Agregado JPCP 030221 Para cuando no estra en avances o página con barra de avances
            var idActividad = $(element).attr("data-boton-finalizar");
            $(element).attr("data-actividad-finalizada", localStorage.getItem(PREFIJO_CURSO + idActividad + "_finalizada"));

        });
    }

    function actualizarActividadesHabilitadas() {
        var debug = false;
        $(".contenedor-actividad").each(function (index, element) { // CUandoi entra a una pagiuna con barra de vances (cartas)
            var idActividad = $(element).attr("id");
            var esParte = idActividad.indexOf("_P");
            var res = idActividad.replace(/\_/g, '.');
            var actividadPartes = eval('UNIDADES.' + res);

            if(actividadPartes == 0){
                var idSiguienteActividad = $(element).next().attr("id");
            }

            if(debug) console.log('En actualizarActividadesHabilitadas, para '+res+', actividadPartes= '+actividadPartes);
            var estatusActividad = localStorage.getItem(PREFIJO_CURSO + idActividad + "_habilitada");
            if(debug) console.log("Estatus del la actividad "+PREFIJO_CURSO + idActividad + "_habilitada, en la iteración actual = "+estatusActividad);

            if(estatusActividad == "false"){
                $(element).attr("disabled", true);
            }

            if (esParte >= 1) { //Es parte
                var ejerciciosHabilitadosporParte = 0;
                for (i = 1; i <= actividadPartes; i++) { // Por cada Parte _P
                    if(debug) console.log(" i = "+i);
                    var estatusEjercicio = localStorage.getItem(PREFIJO_CURSO + idActividad + "_E" + i + "_habilitada");
                    if(debug) console.log("Estatus del ejercicio "+PREFIJO_CURSO + idActividad + "_E" + i + "_habilitada, en la iteración actual ("+ i +") = "+estatusEjercicio);
                    if (estatusEjercicio == "true") {
                        ejerciciosHabilitadosporParte++;
                    }
                }
                if (ejerciciosHabilitadosporParte == actividadPartes) {
                    if(debug) console.log('En actualizarActividadesHabilitadas, ¡¡Total de ejercicios == a Habilitados!!. En la iteración '+i+', cuando  ejerciciosHabilitadosporParte= '+ejerciciosHabilitadosporParte+' y actividadPartes= '+actividadPartes);
                    if(debug) console.log("Estatus inicial (actual "+$(element).attr("id")+") data-actividad-habilitada = "+$(element).attr("data-actividad-habilitada"));
                    if(debug) console.log("Estatus inicial (actual "+$(element).attr("id")+") data-actividad-finalizada = "+$(element).attr("data-actividad-finalizada"));
                    if(ejerciciosHabilitadosporParte !== 0){
                        if(debug) console.log('Número de ejercicios es '+actividadPartes+' entra al primer IF');
                        if($(element).attr("data-actividad-habilitada") == "true" && $(element).attr("data-actividad-finalizada") == "true"){
                            if(debug) console.log('El ejercicios actual tienes data-actividad-habilitada ='+$(element).attr("data-actividad-habilitada"));
                            $(element).next().attr("data-actividad-habilitada", true);
                        } else {
                            if(consultarAnteriorActividad(idActividad)){
                                $(element).attr("data-actividad-habilitada", true);
                            }
                        }
                    } else { // Es una actividad que no tiene ejercicios : Pn: 0
                        if(debug) console.log('Número de ejercicios es '+actividadPartes+' entra al segundo IF');
                        if(consultarAnteriorActividad(idSiguienteActividad)){
                            $(element).attr("data-actividad-habilitada", true);
                        }
                        if($(element).attr("data-actividad-habilitada") == "true"){
                            if(debug) console.log('El ejercicio actual tienes data-actividad-habilitada ='+$(element).attr("data-actividad-habilitada"));
                            $(element).next().attr("data-actividad-habilitada", true);
                        }
                    }
                    if(debug) console.log("Estatus final (actual "+$(element).attr("id")+") data-actividad-habilitada = "+$(element).attr("data-actividad-habilitada"));
                    if(debug) console.log("Estatus final (siguiente "+$(element).next().attr("id")+") data-actividad-habilitada = "+$(element).next().attr("data-actividad-habilitada"));
                } else {
                    if(consultarAnteriorActividad(idActividad)){
                        $(element).attr("data-actividad-habilitada", true);
                    }
                }
            } else { // Es actividad (Avances)
                var totalElementos = (typeof actividadPartes === 'object' && actividadPartes !== null) ? Object.keys(actividadPartes).length : actividadPartes;
                if(debug) console.log('Entrando a avances de actualizarActividadesFinalizadas... cuando totalElementos = ' + totalElementos);
                var partesHabilitadasporActividad = 0; // CUando vienen partes
                var HabilitadasporActividad = 0; // Cuando no hay partes
                var ejerciciosHabilitados = 0;
                for (i = 1; i <= totalElementos; i++) { // Por el total de elementos
                    if(actividadesConPartes){
                        var ejerciciosParte = eval('UNIDADES.' + res + '.P' + i);
                        if(debug) console.log('ejerciciosParte = ' + ejerciciosParte);
                        var ejerciciosHabilitadosporParte = 0;

                        for (j = 1; j <= ejerciciosParte; j++) { // Por el total de elementos
                            var estatusEjercicio = localStorage.getItem(PREFIJO_CURSO + idActividad + "_P" + i + "_E" + j + "_habilitada");
                            if (estatusEjercicio == "true") {
                                ejerciciosHabilitadosporParte++;
                            }
                        }
                        if (ejerciciosHabilitadosporParte == ejerciciosParte) {
                            partesHabilitadasporActividad++;
                        }
                    }else{
                        var ejercicios = eval('UNIDADES.' + res);
                        var estatusEjercicio = localStorage.getItem(PREFIJO_CURSO + idActividad + "_E" + i + "_habilitada");
                        if(debug) console.log('Ejercicios sin parte = ' + ejercicios);
                        if(debug) console.log('estatusEjercicio de ' + PREFIJO_CURSO + idActividad + "_E" + i + "_habilitada"+ " es: "+estatusEjercicio);

                        if (estatusEjercicio == "true") {
                                ejerciciosHabilitados++;
                            if(debug) console.log("ejerciciosHabilitados es: "+ejerciciosHabilitados);
                        }
                    }

                }
                if (partesHabilitadasporActividad == totalElementos || ejerciciosHabilitados == totalElementos) {
                    if (actividadesConPartes){
                        if(partesHabilitadasporActividad !== 0 && $(element).attr("data-actividad-finalizada") == "true") {
                            $(element).next().attr("data-actividad-habilitada", true);
                        }
                    }else{
                        if(debug) console.log("data-actividad-finalizada");
                        if(debug) console.log($(element).attr("data-actividad-finalizada"));
                        if(ejerciciosHabilitados !== 0 && $(element).attr("data-actividad-finalizada") == "true") {
                            if(debug) console.log("data-actividad-habilitada");
                            if(debug) console.log($(element).next().attr("data-actividad-habilitada"));
                            $(element).next().attr("data-actividad-habilitada", true);
                        }
                    }

                }
            }
        });
        $("#frmActividad button[type='submit']").each(function (index, element) { // Agregado JPCP 030221
            var idActividad = $(element).attr("data-boton-finalizar");
            var estatusActividad = localStorage.getItem(PREFIJO_CURSO + idActividad + "_habilitada");
            $(element).attr("data-actividad-habilitada", estatusActividad);

        });
    }


    function cargarRespuestasActividades() { // Agregado JPCP 030221
        $("#frmActividad button[type='submit']").each(function (index, element) {
            var idActividad = $(element).attr("data-boton-finalizar");
            var actividadFinalizada = $(element).attr('data-actividad-finalizada');
            //console.log("En cargarRespuestasActividades, cuando idActividad= "+idActividad+" y actividadFinalizada= "+actividadFinalizada+' y retroColorRetroalimentacion= '+retroColorRetroalimentacion);

            if (actividadFinalizada === "true") {
                cargarRespuestasActividad(idActividad);

                /*if (habilitarRetroActividad){
                    var idNumerico = $(element).attr('data-numerico');
                    var msjFinal = $(element).attr("data-msj-personalizado");

                    if (msjFinal !== undefined) {
                        document.getElementById("U_T_A_MSJ_" + idNumerico).innerHTML = msjFinal;
                    } else {
                        document.getElementById("U_T_A_MSJ_" + idNumerico).innerHTML = "¡Bien hecho! Has completado la actividad.";
                    }

                    var identificadorRetro = $('div.modal-footer.'+idActividad+' div:first-child');
                    $(identificadorRetro).show();
                    /!*if (retroColorRetroalimentacion){
                        identificadorRetro.addClass('modal-header');
                        identificadorRetro.removeClass('alert-success');
                    }*!/
                }*/
            }
        });
    }


    /*Se carga la opcion del menu que este en el storage, si no hay alguna, se carga la
    opcion de bienvenida
    */
    function cargarElementosPorDefecto( force = 0) {
        if (force !== 0){
            cargarContenido(ARREGLO_JSON_MENU[force].ruta);
            cargarBreadcrumb(ARREGLO_JSON_MENU[force].ruta);
            cargarNavegacionFooter(ARREGLO_JSON_MENU[force].ruta);
            seleccionarEnMenu(ARREGLO_JSON_MENU[force].ruta);
        } else {
            if (localStorage.getItem(PREFIJO_CURSO + "referencia") === null) { // Esto es para ubicar al usuario donde se quedó.
                var posObjBienvenida = 0;
                cargarContenido(ARREGLO_JSON_MENU[posObjBienvenida].ruta);
                cargarBreadcrumb(ARREGLO_JSON_MENU[posObjBienvenida].ruta);
                cargarNavegacionFooter(ARREGLO_JSON_MENU[posObjBienvenida].ruta);
                seleccionarEnMenu(ARREGLO_JSON_MENU[posObjBienvenida].ruta);
            } else {
                cargarContenido(localStorage.getItem(PREFIJO_CURSO + "referencia"));
                cargarBreadcrumb(localStorage.getItem(PREFIJO_CURSO + "referencia"));
                cargarNavegacionFooter(localStorage.getItem(PREFIJO_CURSO + "referencia"));
                seleccionarEnMenu(localStorage.getItem(PREFIJO_CURSO + "referencia"));
            }
        }
    }

    /*Crea un elemento padre que no tendra hijos*/
    function crearPadreSinHijos(elementoMenu, contenedor) {
        var li = $("<li/>");
        var a = $("<a/>", {
            "href": elementoMenu.ruta,
            "class": "btnNavegacion"
        });
        var i = $("<i/>", {
            "class": "menu-icon fa fa-folder"
        });
        var span = $("<span/>", {
            "class": "menu-text",
            "text": elementoMenu.titulo
        });
        var b = $("<b/>", {
            "class": "arrow"
        });
        a.append(i, span);
        li.append(a, b);
        contenedor.append(li);
    }

    /*Si el texto del padre ya esta en el menu regresa true.*/
    function existePadreEnMenu(textoRecibido) {
        var padres = $("span.menu-text");
        var existe = false;
        $(padres).each(function () {
            var texto = $(this).text();
            if ($.trim(textoRecibido) === $.trim(texto)) {
                existe = true;
                return true;
            }
        });
        return existe;
    }

    /*Crea un padre y ademas le agrega como hermano una etiqueta ul
     con clase submenu para poder agregar elementos hijos.
     */
    function crearPadre(texto, contenedor) {
        var li = $("<li/>");
        var a = $("<a/>", {
            "href": "#",
            "class": "dropdown-toggle"
        });
        var i = $("<i/>", {
            "class": "menu-icon fa fa-folder"
        });
        var span = $("<span />", {
            "class": "menu-text",
            "text": texto
        });
        var b1 = $("<b/>", {
            "class": "arrow fa fa-angle-down"
        });
        var b2 = $("<b/>", {
            "class": "arrow"
        });
        var ul = $("<ul/>", {
            "class": "submenu"
        });
        a.append(i, span, b1);
        li.append(a, b2, ul);
        contenedor.append(li);
    };

    /*Crea un elemento hijo y lo agrega al
    contenedor con clase submenu*/
    function agregarHijoAPadre(elementoMenu) {
        var padres = $("span.menu-text");
        $(padres).each(function () {
            var textoDeListaPadres = $(this).text();
            if ($.trim(elementoMenu.padre) === $.trim(textoDeListaPadres)) {
                var contenedor = $(this).parent().next().next();
                // if(elementoMenu.titulo.indexOf("Parte") == -1) { // JPCP para modificación del menú
                    var li = crearHijo(elementoMenu);
                    contenedor.append(li);
                    return true;
                // }
            }
        });
    };

    /*Crea un hijo y lo regresa*/
    function crearHijo(elementoMenu) {
        var avance = elementoMenu.titulo.indexOf("Avances");
        var temaActividad = elementoMenu.titulo.indexOf("Tema") + elementoMenu.titulo.indexOf("Actividad");
        var temaNumero = elementoMenu.titulo.match(/\d+/);

        elementoMenu.titulo = (temaActividad == 8) ? elementoMenu.titulo.replace("Tema "+temaNumero+"."," \t ") : elementoMenu.titulo;
        var identar = (avance == 0 || elementoMenu.evaluacion == "ejercicio") ? " indentar1" : (temaActividad == 8) ? " indentar2" : "";
        var mostrar = (ocultarPartesEnMenu && elementoMenu.parte == "true") ? " no-mostrar" : "";

        if(elementoMenu.evaluacion == "modalEvaluaciones" || elementoMenu.evaluacion == "modalEvaluacionFinal"){
            var li = $("<li/>", {
                "class": ""+mostrar,
                "id": elementoMenu.idevaluacion,
                "onclick" : "linkModalEvaluaciones(this.id)",
            });
            var a = $("<a/>", {
                "href": "#",
                "onclick": "return false;",
                "class": "btnNavegacion"+identar
            });
            var s = $("<span/>", {
                "onclick": elementoMenu.ruta,
                "text": elementoMenu.titulo,
                "class": "menu-text"
            });
        } else {
            var li = $("<li/>", {
                "class": ""+mostrar
            });

            // AGREGAR CLASE "prueba" SOLO PARA SUBTEMAS
            var claseEnlace = "btnNavegacion" + identar;
            if (elementoMenu.tipoRecurso === "subtema") {
                claseEnlace += " prueba";
            }

            var a = $("<a/>", {
                "href": elementoMenu.ruta,
                "text": elementoMenu.titulo,
                "class": claseEnlace,
                "onclick": "return false;"
            });
        }

        var i = (avance == 0) ? $("<i/>", {
            "class": "menu-icon fa fa-star",
        }) : (temaActividad == 8) ? $("<i/>", {
            "class": "menu-icon fa fas fa-cubes",
        }) : (elementoMenu.tipoRecurso == "introduccion") ? $("<i/>", {
            "class": "menu-icon icon-resumen",
        }) : (elementoMenu.tipoRecurso == "guia") ? $("<i/>", {
            "class": "menu-icon icon-guia-didactica",
        }) : (elementoMenu.tipoRecurso == "tema") ? $("<i/>", {
            "class": "menu-icon fa fa-file",
        }) : (elementoMenu.tipoRecurso == "subtema") ? $("<i/>", {
            "class": "menu-icon fa fa-file-text-o",
            "style": "margin-left: 30px;"
        }) : (elementoMenu.tipoRecurso == "actividad") ? $("<i/>", {
            "class": "menu-icon fa fa-cubes",
        }) : (elementoMenu.tipoRecurso == "evaluacion") ? $("<i/>", {
            "class": "menu-icon fa fa-cube",
        }) : (elementoMenu.progresoresumen == "") ? $("<i/>", {
            "class": "menu-icon icon-introduccion",
        }) : (elementoMenu.progresoautoeva == "") ? $("<i/>", {
            "class": "menu-icon icon-autoevaluacion",
        }) : (elementoMenu.progreso == "") ? $("<i/>", {
            "class": "menu-icon icon-ebook",
        }) : (elementoMenu.progresoevafinal == "") ? $("<i/>", {
            "class": "menu-icon icon-evaluacion-final",
        }) : $("<i/>", {
            "class": "menu-icon fa fa-caret-right",
        });

        var b = $("<b/>", {
            "class": "arrow"
        });

        a.append(i);
        if(elementoMenu.evaluaciond == "true") {
            a.append(s);
        }
        //Cambios para ver el elemento en el menú 13-05-2022
        if(elementoMenu.evaluacion1 == "true") {
            a.append(s);
        }
        if(elementoMenu.evaluacion2 == "true") {
            a.append(s);
        }
        if(elementoMenu.evaluacion3 == "true") {
            a.append(s);
        }
        if(elementoMenu.evaluacionF == "true") {
            a.append(s);
        }
        //Cambios para ver el elemento en el menú 13-05-2022
        li.append(a, b);
        return li;
    }

    /*NOTA: Los id de las actividades deben coincidir con su nombre en los HTML*/
    $("body").on(touchEvent, ".contenedor-actividad", function (e) {
        // e.preventDefault();

        var idActividadClickeada = $(this).attr('id');

        if($(this).attr("data-actividad-habilitada") == "false"){ // JPCP para que no ralice ninguna acción al clickear en la carta cuando está deshabilitada
            return false;
        }

        var nombreUnidad = idActividadClickeada.charAt(0) + idActividadClickeada.charAt(1);
        var referencia = nombreUnidad + "/" + idActividadClickeada + ".html";
        if(cargarActividadesenModal !== true){
            if ($.trim(referencia) !== "#") {
                /*Se cargan los elementos dinamicos a partir de la seleccion en el sidebar
                o en la navegacion del footer*/
                seleccionarEnMenu(referencia);
                cargarContenido(referencia);
                cargarBreadcrumb(referencia);
                cargarNavegacionFooter(referencia);
                guardarOpcionDeMenuEnStorage(referencia);
            }
        } else {
            var tituloActividad = $(this).find(".caption h3 ~ h3").text();
            var numeroActividad = $(this).find(".caption h3:nth-child(1)").text();
            var actividadHabilitada = $(this).attr('data-actividad-habilitada');
            var actividadFinalizada = $(this).attr('data-actividad-finalizada');

            $('#myModal .modal-body').load(nombreUnidad + "/" + idActividadClickeada + ".html #contenido-actividad", function () { // Para ir al Modal
                /*INTERACTIVIDAD Agregando animación a las modales*/
                /*$('#titulo-modal').addClass('animated shake');*/
                /*if (animaciones) {
                    $('#contenido-actividad h3').addClass('animated flipInX');
                    $('#contenido-actividad img').addClass('animated fadeInUpBig');
                    $('#contenido-actividad input').addClass('animated bounce');
                    $('.cuadroLecturaTexto').addClass('animated bounceInUp');
                }*/

                /*****************
                 * Acción para activar el siguimiento de los contenidos
                 */
                /*
               $('#myModal').modal({
                   show: (actividadHabilitada === "true")
               });

               ** Para desarrollo
                $('#myModal').modal({
                  show: true
                });
            */

                $("#titulo-modal").html("<strong>" + numeroActividad + "</strong>" + ": " + tituloActividad);
                if (actividadFinalizada === "true") cargarRespuestasActividad(idActividadClickeada);


            });
        }
    });

//============================================================================================================================
//Baraja las respuestas de la autoevaluaciones
    function addOptions(domElement, selector) {
        var select = document.getElementsByName(domElement)[0];

        for (value in selector) {
            var option = document.createElement("option");
            option.text = selector[value];
            select.add(option);
        }
    }

//============================================================================================================================

    cuentaRegresiva = function (tiempo) {
        if (tiempo > 0) {
            /*
            $("#cuentaRegresiva").text(tiempo + (tiempo !== 1 ? " segundos." : " segundo."));
            tiempo--;
            idTimeout = setTimeout("cuentaRegresiva(" + tiempo + ")", 1000);
            */
        } else {
            $('#myModal').modal('hide');
            $(".alert-success").hide();
            $(".alert-danger").hide();
        }
    }

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    $(document).on("submit", "#frmActividad", function (ev) {
        ev.preventDefault();// cancel form submission
        var debug = false;

        // idNumerico = $("button[type=submit]:focus",this).attr("data-numerico"); // No funciona para todos los navegadores de celular
        // Agregado para soporte a movil se sustituye por la línea anterior que funciona sólo para navegadores
        var data_numerico = $("button[type='submit'][clicked='true']").attr("data-numerico");
        var idNumerico = null;
        $("#frmActividad button[type='submit']").each(function (index, element) {
            var dataNumerico = $(element).attr("data-numerico");
            var estatus = $(element).attr("clicked");
            if(estatus == "true" && dataNumerico !== undefined && parseInt(dataNumerico) == parseInt(data_numerico)){
                idNumerico = data_numerico;
                return true;
            }
        });
        if(debug) console.log("on submit idNumerico: " + idNumerico);


        var btnFinalizar = $(".btn-finalizar [data-numerico='" +idNumerico+"']");
        if(debug) console.table(btnFinalizar);

        var identificadorEjercicio = $("#frmActividad button[type='submit'][data-numerico='"+idNumerico+"']").attr("data-boton-finalizar");
        var identificadorRetroEjercicioOK = $('div.modal-footer.'+identificadorEjercicio+' div:first-child');
        var identificadorRetroEjercicioNO = $('div.modal-footer.'+identificadorEjercicio+' div:first-child').next();
        var respuestasEjercicios = $("#contenido-actividad [data-actividad='" + identificadorEjercicio + "']");
        var validarRespuestas = $("#frmActividad button[type='submit'][data-numerico='"+idNumerico+"']").attr("data-validar-respuestas");
        var msjFinal = $("#frmActividad button[type='submit'][data-numerico='"+idNumerico+"']").attr("data-msj-personalizado");

        if(debug) console.log('identificadorEjercicio: ' + identificadorEjercicio);
        if(debug) console.group(respuestasEjercicios)
        if(debug) console.log('validarRespuestas: ' + validarRespuestas)
        // console.log('msjFinal: ' + msjFinal)

        if (msjFinal !== undefined) {
            document.getElementById("U_T_A_MSJ_" + idNumerico).innerHTML = msjFinal;
        } else {
            document.getElementById("U_T_A_MSJ_" + idNumerico).innerHTML = "¡Bien hecho! Has completado la actividad.";
        }
        /*if (retroColorRetroalimentacion){
            var successOriginal=$(".alert-success");
            successOriginal.addClass('modal-header');
            successOriginal.removeClass('alert-success');
            var dangerOriginal=$(".alert-danger");
            dangerOriginal.addClass('txtema');
            dangerOriginal.removeClass('alert-danger');
            alertaExito = $(".modal-header");
            alertaError = $(".txtema");
        }else{
        alertaExito = $(".alert-success");
        alertaError = $(".alert-danger");
        }*/

        var identificadorAlerts = $('div.modal-footer');
        var identificadorAlert = $('div.modal-footer.'+identificadorEjercicio);
        // console.log("identificadorAlert");
        // console.log(identificadorAlert);
        $(identificadorAlerts).hide();
        $(identificadorAlert).show();
        //$(alertaExito).hide();
        //$(alertaError).hide();

        if (validarRespuestasCorrectas(respuestasEjercicios, validarRespuestas)) {
            //alert("Continua después de validarRespuestasCorrectas");
            // $(".btn-finalizar [data-numerico='" + idNumerico + "']").attr("disabled", true);
            /*if(disabledBtnFinalizar){
                $("[data-numerico='" + idNumerico + "']").attr("disabled", true);
            }else{
                $("[data-numerico='" + idNumerico + "']").attr("disabled", false);
            }*/
            //  $('.btn-finalizar').attr("disabled" , true);
            finalizarActividad(PREFIJO_CURSO + identificadorEjercicio + "_finalizada",identificadorEjercicio);
            //console.log("on(\"submit\", \"#frmActividad\", SE finalizó: "+PREFIJO_CURSO + identificadorEjercicio + "_finalizada");
            habilitarSiguienteActividad(PREFIJO_CURSO + identificadorEjercicio + "_finalizada");
            //console.log("on(\"submit\", \"#frmActividad\", SE habilitó: "+PREFIJO_CURSO + identificadorEjercicio + "_finalizada");
            //$(alertaExito).show();
            idTimeout = setTimeout("cuentaRegresiva(" + tiempoActividad + ")");
            $(identificadorAlerts).show();
            $("#frmActividad button[type='submit']").each(function (index, element) {
                var idActividad = $(element).attr("data-boton-finalizar");
                var actividadFinalizada = $(element).attr('data-actividad-finalizada');
                var identificadorRetros = $('div.modal-footer.'+idActividad);
                if(debug) console.log("En identificadorAlerts, cuando idActividad= "+idActividad+" y actividadFinalizada= "+actividadFinalizada);
                if(debug) console.log(identificadorRetros);

                if (actividadFinalizada !== "true") {
                    if(debug) console.log("No se actividadFinalizada ");
                    var identificadorRetros = $('div.modal-footer.'+idActividad);
                    $(identificadorRetros).hide();

                }

            });
        } else {
            // $(alertaError).show();
            $("#frmActividad button[type='submit']").each(function (index, element) {
                var idActividad = $(element).attr("data-boton-finalizar");
                var actividadFinalizada = $(element).attr('data-actividad-finalizada');
                var identificadorRetros = $('div.modal-footer.'+idActividad);
                var identificadorRetro = $('div.modal-footer.'+idActividad+' div:first-child');
                //if(debug) console.log("En identificadorAlerts, cuando idActividad= "+idActividad+" y actividadFinalizada= "+actividadFinalizada+' y retroColorRetroalimentacion= '+retroColorRetroalimentacion);
                if(debug) console.log(identificadorRetros);

                if (actividadFinalizada === "true") {
                    if(debug) console.log("actividadFinalizada ");
                    var identificadorRetros = $('div.modal-footer.'+idActividad);
                    $(identificadorRetros).show();
                    $(identificadorRetro).show();
                    $(identificadorRetroEjercicioOK).hide();
                } else {
                    $(identificadorRetroEjercicioOK).hide();
                    $(identificadorRetroEjercicioNO).show();
                }

            });
        }
    });

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    /*Cuando los ejercicios de la actividad requieren validacion se ejecuta este metodo*/
    /*function validarRespuestasCorrectas(respuestasEjercicios, validarRespuestas) {
        if (validarRespuestas === "true") {
            if(retroColorReactivo){
            $(".mensaje-correcto-label").removeClass("mensaje-correcto-label");
            $(".mensaje-error-label").removeClass("mensaje-error-label");
            $(".mensaje-correcto-select").removeClass("mensaje-correcto-select");
            $(".mensaje-error-select").removeClass("mensaje-error-select");
            $(".mensaje-correcto-1-caracter").removeClass("mensaje-correcto-1-caracter");
            $(".mensaje-error-1-caracter").removeClass("mensaje-error-1-caracter");
            }



            var respuestasCorrectas = true; //Bandera que se utiliza para validar que todas las respuestas esten correctas.
            var i = 0;
            for (i = 0; i < respuestasEjercicios.length; i++) {
                if ($(respuestasEjercicios[i]).attr("type") === "radio") {
                    if ($(respuestasEjercicios[i]).prop("checked") === true) {
                        if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "true") {
                            if(retroColorReactivo) {
                            $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                            }
                        } else {
                            if(retroColorReactivo) {
                            $(respuestasEjercicios[i]).next().addClass("mensaje-error-label");
                            }
                            respuestasCorrectas = false;
                        }
                    }
                } else if ($(respuestasEjercicios[i]).attr("type") === "checkbox") {
                    if (($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "true" && $(respuestasEjercicios[i]).prop("checked") === true) || ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "false" && $(respuestasEjercicios[i]).prop("checked") === false)) {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                        }
                    } else if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "") {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                        }
                    } else {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).next().addClass("mensaje-error-label");
                        }
                        respuestasCorrectas = false;
                    }
                } else if ($(respuestasEjercicios[i]).attr("data-escribe-letra") === "true") {
                    if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === $(respuestasEjercicios[i]).val()) {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).addClass("mensaje-correcto-1-caracter");
                        $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                        }
                    } else {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).addClass("mensaje-error-1-caracter");
                        $(respuestasEjercicios[i]).next().addClass("mensaje-error-label");
                        }
                        respuestasCorrectas = false;
                    }
                } else if ($(respuestasEjercicios[i]).attr("data-selecciona-opcion") === "true") {
                    if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === $(respuestasEjercicios[i]).val() || $(respuestasEjercicios[i]).attr("data-respuesta-correcta-2") === $(respuestasEjercicios[i]).val()) {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).addClass("mensaje-correcto-select");
                        }
                    } else {
                        if(retroColorReactivo) {
                        $(respuestasEjercicios[i]).addClass("mensaje-error-select");
                        }
                        respuestasCorrectas = false;
                    }
                }


            }

            /!*Si todas las respuestas de los radio fueron correctas se procede a persistir en el localStorage*!/
            if (respuestasCorrectas === true) {
                for (i = 0; i < respuestasEjercicios.length; i++) {
                    if ($(respuestasEjercicios[i]).attr("type") === "radio") {
                        if ($(respuestasEjercicios[i]).prop("checked") === true) {
                            if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "true") {
                                switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                            }
                        }
                    } else if ($(respuestasEjercicios[i]).attr("type") === "checkbox") {
                        if ($(respuestasEjercicios[i]).prop("checked") === true) {
                            if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "true") {
                                switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                            } else if ($(respuestasEjercicios[i]).attr("data-respuesta-correcta") === "") {
                                switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                            }
                        }
                    } else {
                        /!*Si el elemento no es un radio podria ser una caja de texto, se procede a persistir en localStorage*!/
                        if ($(respuestasEjercicios[i]).val() !== "") {
                            switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                        }
                    }
                }
                return true
            } else {
                return false;
            }

        } else {
            /!*Entra aqui cuando la actividad no requiere validaciones en sus respuestas*!/
            var i = 0;
            for (i = 0; i < respuestasEjercicios.length; i++) {
                if ($(respuestasEjercicios[i]).attr("type") === "radio") {
                    if ($(respuestasEjercicios[i]).prop("checked") === true) {
                        switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                    }
                } else if ($(respuestasEjercicios[i]).attr("type") === "checkbox") {
                    if ($(respuestasEjercicios[i]).prop("checked") === true) {
                        switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                    }
                } else {
                    switchStorage.setItem(PREFIJO_CURSO + respuestasEjercicios[i].id, respuestasEjercicios[i].value);
                }

            }
            return true;
        }
    }*/

    function finalizarActividad(idEjercicioFinalizar, identificadorEjercicio) {
        //console.log("identificadorEjercicio = "+identificadorEjercicio+" y idEjercicioFinalizar = "+idEjercicioFinalizar);
        $("#frmActividad button[type='submit'][data-boton-finalizar='"+identificadorEjercicio+"']").attr("data-actividad-finalizada", true);
        switchStorage.setItem(idEjercicioFinalizar, true);
        actualizarActividadesFinalizadas();
    }

    function habilitarSiguienteActividad(identificadorActividad) {
        var arregloActividades = obtenerArregloActividades();
        var i = 0;
        for (i = 0; i < arregloActividades.length; i++) {
            if (arregloActividades[i] === identificadorActividad) {
                if ((i + 3) < arregloActividades.length) switchStorage.setItem(arregloActividades[i + 3], true);
            }
        }
        actualizarActividadesHabilitadas();
    }

    function consultarAnteriorActividad(identificadorActividad) {
        var debug = true;
        if(debug) console.log("Entra a consultarAnteriorActividad con "+PREFIJO_CURSO+identificadorActividad+"_E1_habilitada");
        var estatusHabilitadaActividadPrevia = 'false';
        var estatusFinalizadaActividadPrevia = 'false';
        var arregloActividades = obtenerArregloActividades();
        for (i = 0; i < arregloActividades.length; i++) {
            if (arregloActividades[i] == PREFIJO_CURSO+identificadorActividad+"_E1_habilitada") {
                if(debug) console.log('En consultarAnteriorActividad() en la posición  i = '+i);
                if(debug) console.log('Se encuentra '+arregloActividades[i]);
                if ((i - 3) < arregloActividades.length) {
                    estatusHabilitadaActividadPrevia = localStorage.getItem(arregloActividades[i - 2]);
                    estatusFinalizadaActividadPrevia = localStorage.getItem(arregloActividades[i - 3]);
                    if(debug) console.log('Se encuentra '+arregloActividades[i]);
                    if(debug) console.log('En Finalizada de Actividad previa '+arregloActividades[i - 2]+' el estatus es: '+estatusHabilitadaActividadPrevia);
                    if(debug) console.log('En Habilitada de Actividad previa '+arregloActividades[i - 3]+' el estatus es: '+estatusFinalizadaActividadPrevia);
                }
            }
        }
        return (estatusHabilitadaActividadPrevia == 'true' && estatusFinalizadaActividadPrevia == 'true') ? true : false;
    }

    /*FALTA CREAR UN DATA ATTRIBUTE PARA DEFINIR IDENTIFICAR UN TIPO DE EJERCICIO EN LOS ELEMENTOS*/
    function cargarRespuestasActividad(identificadorEjercicio) {
        // console.log("Entrando a cargarRespuestasActividad con identificadorEjercicio= "+identificadorEjercicio);
        var respuestasEjercicios = $("#contenido-actividad [data-actividad='" + identificadorEjercicio + "']");
        var respuestasCheck = $("#contenido-actividad [data-actividad-check='" + identificadorEjercicio + "']");

        var i = 0;
        for (i = 0; i < respuestasEjercicios.length; i++) {

            if ($(respuestasEjercicios[i]).attr("type") === "radio") {
                if (localStorage.getItem(PREFIJO_CURSO + respuestasEjercicios[i].id) !== null) {
                    $(respuestasEjercicios[i]).prop("checked", true);
                    $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                }
            } else if ($(respuestasEjercicios[i]).attr("type") === "checkbox") {
                if (localStorage.getItem(PREFIJO_CURSO + respuestasEjercicios[i].id) !== null) {
                    $(respuestasEjercicios[i]).prop("checked", true);
                    $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                }
            } else if ($(respuestasEjercicios[i]).attr("data-escribe-letra") === "true") {
                $(respuestasEjercicios[i]).addClass("mensaje-correcto-1-caracter");
                $(respuestasEjercicios[i]).next().addClass("mensaje-correcto-label");
                $(respuestasEjercicios[i]).val(localStorage.getItem(PREFIJO_CURSO + respuestasEjercicios[i].id));
            } else if ($(respuestasEjercicios[i]).attr("data-selecciona-opcion") === "true") {
                $(respuestasEjercicios[i]).addClass("mensaje-correcto-select");
                $(respuestasEjercicios[i]).val(localStorage.getItem(PREFIJO_CURSO + respuestasEjercicios[i].id));
            } else {
                respuestasEjercicios[i].value = localStorage.getItem(PREFIJO_CURSO + respuestasEjercicios[i].id);
            }

        }
        /*if (deshabilitarActividad){ // Para que no se deshabiliten las actividades JPCP 030221
        desactivarElementosActividad(identificadorEjercicio, respuestasEjercicios, respuestasCheck);
        }*/
    }

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    var idCheck = new Array();

    function desactivarElementosActividad(identificadorEjercicio, respuestasEjercicios, respuestasCheck) {
        // console.log("Entra a desactivarElementosActividad");
        var actividadFinalizada = $("#" + identificadorEjercicio + "").attr("data-actividad-finalizada");
        var ejercicioFinalizado = $("#frmActividad button[type='submit'][data-boton-finalizar='"+identificadorEjercicio+"']").attr("data-actividad-finalizada"); // Agregado JPCP 030221

        if (actividadFinalizada === "true") {
            $(".btn-finalizar").prop("disabled", true);
            var i = 0;
            for (i = 0; i < respuestasEjercicios.length; i++) {
                respuestasEjercicios[i].disabled = true;

            }
            for (var j = 0; j < respuestasCheck.length; j++) {
                var idsss = respuestasCheck[j].id;
                idCheck.push(idsss);
                document.getElementById(idsss).removeAttribute("style");
            }

        }
        if (ejercicioFinalizado === "true") { // Agregado JPCP 030221
            $("#frmActividad button[type='submit'][data-boton-finalizar='"+identificadorEjercicio+"']").prop("disabled", true);
            var i = 0;
            for (i = 0; i < respuestasEjercicios.length; i++) {
                respuestasEjercicios[i].disabled = true;

            }
            for (var j = 0; j < respuestasCheck.length; j++) {
                var idsss = respuestasCheck[j].id;
                idCheck.push(idsss);
                document.getElementById(idsss).removeAttribute("style");
            }

        }

    }

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    $(document).on("change", "select", function (ev) {

        $(this).removeClass("mensaje-correcto-select");
        $(this).removeClass("mensaje-error-select");

    });


    function cargarEstatusActividades() {
        // alert("Entra a cargarEstatusActividades cuando, useDbStorage= "+useDbStorage+" y existeLocalStorage = "+existeLocalStorage);
       if (!useDbStorage) { // Inicializa actividades en Local
           if(existeLocalStorage !== null){

           }
           else{
               inicializarArregloActividades();
           }
            // location.reload(); //TODO 2021 REVISAR
        }
        if (useDbStorage && sincronizaCliente === 0) { // Inicializa actividades en servidor
            // console.log('Entrando a inicializar Portable para Base de datos');
            inicializarArregloActividades();
            $.portableCliente.sincronizaLS(' Main -cargarEstatusActividades() :: sincronizaCliente = ' + sincronizaCliente + ' :: Inicializar datos del portable en BD ', 'inicializarPortable');
            // location.reload(); //TODO 2021 REVISAR
        }
    }

    function inicializarArregloActividades() { // Setea los elementos (ejercicios E y Actividades A) a false
        var arregloActividades = obtenerArregloActividades();
        // console.log("Antes de limpiar localStorage");
        // localStorage.clear();
        // console.log("Después de limpiar localStorage");
        var i;
        for (i = 0; i < arregloActividades.length; i++) {
            localStorage.setItem(arregloActividades[i], false);
        }
        //Se habilita la primer actividad
        localStorage.setItem(arregloActividades[1], true);
        if (useDbStorage) {
            localStorage.setItem('C' + datosPortable.courseid + '_token', strTBd); // Agregar token a LS para mandarlo a BD
            localStorage.setItem('RFE', datosPortable.rfe); // Agregar RFE a LS para mandarlo a BD
        }
    }

    function obtenerArregloActividades() {
        var debug = false; // Para debug del metodo

        // alert("Entrando a obtenerArregloActividades");
        var arregloActividades = [];
        var k = 0;

        $.each(UNIDADES, function (U, unidades) {
            if(debug) console.log("U: " + U);
            if (Object.keys(unidades).length >= 1)
                $.each(unidades, function (T, temas) {
                    if(debug) console.log(" T: " + T);
                    if (Object.keys(temas).length >= 1)
                        $.each(temas, function (A, actividades) {
                            if(debug) console.log("  A: " + A);
                            if (Object.keys(actividades).length >= 1)
                                for (var [key, value] of Object.entries(actividades)) {
                                    // console.log(key + ' ' + value); // "a 5", "b 7", "c 9"
                                    for (j = 1; j <= value; j++) {
                                        arregloActividades[k++] =  PREFIJO_CURSO + U + "_" + T + "_" + A + "_" + key + "_E" + j + "_finalizada";
                                        if(debug) console.log(" k [" + k + "] = " + PREFIJO_CURSO + U + "_" + T + "_" + A + "_" + key + "_E" + j + "_finalizada");
                                        arregloActividades[k++] =  PREFIJO_CURSO + U + "_" + T + "_" + A + "_" + key + "_E" + j + "_habilitada";
                                        if(debug) console.log(" k [" + k + "] = " + PREFIJO_CURSO + U + "_" + T + "_" + A + "_" + key + "_E" + j + "_habilitada");
                                    }
                                }
                        });
                    for (var [key, value] of Object.entries(temas)) {
                        if(debug) console.log(key + ' ' + value); // "a 5", "b 7", "c 9"
                        for (j = 1; j <= value; j++) {
                            arregloActividades[k++] =  PREFIJO_CURSO + U + "_" + T + "_" + key + "_E" + j + "_finalizada";
                            arregloActividades[k++] =  PREFIJO_CURSO + U + "_" + T + "_" + key + "_E" + j + "_habilitada";
                            if(debug) console.log(" k [" + k + "] = " + PREFIJO_CURSO + U + "_" + T + "_" + key + "_E" + j + "_habilitada");
                        }
                    }

                });
            for (var [key, value] of Object.entries(unidades)) {
                // console.log(key + ' ' + value); // "a 5", "b 7", "c 9"
                for (j = 1; j <= value; j++) {
                    arregloActividades[k++] = PREFIJO_CURSO + U + "_" + key + "_A" + j + "_finalizada";
                    arregloActividades[k++] = PREFIJO_CURSO + U + "_" + key + "_A" + j + "_habilitada";
                    if(debug) console.log(" k [" + k + "] = " + PREFIJO_CURSO + U + "_" + key + "_A" + j + "_habilitada");
                }
            }
        });
        //console.log("Tamaño de arregloActividades: "+arregloActividades.length); //TODO 2021 para obtener el total de actividades
        // console.log("Saliendo de obtenerArregloActividades");
        return arregloActividades;
    }

    $(document).on(touchEvent, ".u2-t1-a7 input[type='radio'][data-actividad='U2_T1_A7']", function () {
        var inputText = $(this).next().next().next();
        if ($(inputText).length) {
            var valorRequired = $(inputText).prop('required');
            if (valorRequired === false) {
                $(inputText).prop('required', true);
            }
        } else {
            inputText = $(this).parent().prev().children(":nth-child(4)");
            var valorRequired = $(inputText).prop('required');
            if (valorRequired === true) {
                $(inputText).prop('required', false);
            }
        }

    });

    /*Para vaciar  el contenido del modal de actividades cuando se cierre. */
    //TODO revisar 2021 para actualizar avances



    const MESSAGES = { //TODO Traductor de mensajes Jquery
        "1": { // Tipo
            "1": "Ya existe una sesión de {usuario} del {lastUpdate}, en este equipo ¿Es usted?, ¿desea continuar donde se quedó?", // Mensaje CONFIRM //Todo Identificar si la sesión en LS pertenece al mismo curso.
            "2": "Está iniciando una nueva sesión. Dé clic en el botón 'Importar evidencia' para importar sus datos. Al terminar puede cerrar el navegador y regresar más tarde para continuar donde se quedó." +
                " En caso de que no desee continuar trabajando en este mismo equipo, por favor dé clic en el botón 'Guardar evidencia' para generar su evidencia. Guarde el archivo de evidencia (evidencia.mvt) para continuar en otro equipo o para suvirla al MEVyT en línea y actualizar su avance.",
            "3": "Hola nuevamente {usuario}. Continuará la sesión del {lastUpdate}. Al terminar puede cerrar el navegador y regresar más tarde para continuar donde se quedó." +
                " En caso de que no desee continuar trabajando en este mismo equipo, por favor dé clic en el botón 'Guardar evidencia' para generar su evidencia. Resguarde el archivo de evidencia (evidencia.mvt) para continuar en otro equipo o para suvirla al MEVyT en línea y actualizar su avance.",
            "4": "Bienvenido {usuario}, está iniciando una nueva sesión. Adelante con sus actividades. Al terminar puede cerrar el navegador y regresar más tarde para continuar donde se quedó." +
                " En caso de que no desee continuar trabajando en este mismo equipo, por favor dé clic en el botón 'Guardar evidencia' para dascargar su evidencia. Resguarde el archivo de evidencia (evidencia.mvt) para continuar en otro equipo o para suvirla al MEVyT en línea y actualizar su avance.",
        },
        "2": {
            "4": "El paquete que está a punto de descargar contiene la carpeta {carpetaCurso} con la versión del portable del curso {Nombre del curso} y el archivo {rfe}.MVT, este archivo contiene su token para sincronización del curso. " +
                "Cada vez que acceda al curso en un equipo distinto se le pedirá que proporciones este archivo para recuperar y/o guardar sus avances.",
            "5": 2 //Evaluaciones
        }
    };
});

// LIMPIAR CONTENIDO IFRAME EN MODAL

function cleanModal() {
    //$('#frame').html('');
    $( '#modalCalif' ).find('iframe')[0].src = $( '#modalCalif' ).find('iframe')[0].src;
    $( '#modalCalif' ).find('iframe')[1].src = $( '#modalCalif' ).find('iframe')[1].src;
    $( '#modalForo' ).find('iframe')[0].src = $( '#modalForo' ).find('iframe')[0].src;
    $( '#modalParticipantes' ).find('iframe')[0].src = $( '#modalParticipantes' ).find('iframe')[0].src;
}
// TERMINA LIMPIAR CONTENIDO IFRAME EN MODAL


