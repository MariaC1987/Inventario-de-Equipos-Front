// src/pages/Dashboard/components/config/estructurasEquipos.js

// ✅ LISTA DE UBICACIONES PREDEFINIDAS (la misma que ya tienes)
export const ubicacionesPredeterminadas = [
"ADMINISTRACIÓN", "ALMACÉN REPUESTOS", "ACTIVOS FIJOS", "ALMACÉN GENERAL",
"ARQUITECTURA", "ASISTENTE GERENCIA", "ASISTENTE SUBGERENCIA", "BBQ",
"BODEGA", "BODEGA JARDÍN", "BOLOS", "BOMBAS DE AGUA", "BOMBAS PISCINA",
"CAFETERÍA", "CAMPO 1", "CAMPO 2", "CAMPO PRÁCTICA", "CAPILLA",
"CHEF ADMINISTRATIVO", "CHEF EJECTIVO", "CLUB", "COCINA", "COCINA PRINCIPAL",
"COMEDOR", "COMEDOR FUNCIONARIOS", "COMEDOR PRINCIPAL", "COMPRAS", "COWORKING",
"CUARTO BOMBAS PISCINA", "CUARTO DE TACOS RACK", "CUARTO ELÉCTRICO PARQUEADERO",
"CUARTO RACK ADMINISTRACIÓN", "CUARTO RACK CAFETERÍA", "CUARTO RACK COCINA",
"CUARTO RACK COMEDOR PRINCIPAL", "CUARTO TACOS", "CUARTO TÉCNICO ADMON",
"DEPORTES", "DIRECTOR MANTENIMIENTO", "EDIFICIO ADMINISTRATIVO", "EVENTOS",
"GARANTÍA", "GESTIÓN HUMANA", "GUARDERÍA", "GYM", "HELADERÍA", "HÍPICA",
"JEFE CONTABILIDAD", "JEFE STEWART", "MANTENIMIENTO", "MINIMARKET", "OFICINA",
"OFICINA AYB", "OFICINA BAR", "OFICINA DE MANTENIMIENTO", "OFICINA DE SEGURIDAD",
"OFICINA DEPORTES", "OFICINA FUTBOL", "OFICINA JEFE STEWARD", "OFICINA MAITRE",
"OFICINA SDE SISTEMA DE RIEGO CAMPO 1", "OFICINA SEGURIDAD", "OFICINA COSTOS",
"PARQUEADERO", "PASILLO VESTIER DAMAS", "PASTELERÍA", "PENDIENTE POR ASIGNAR",
"PORTERÍA", "PUBLICIDAD", "RACK", "RAMPA", "RECEPCIÓN", "REFUGIO CAMPO 2",
"REFUGIO HÍPICA", "REFUGIO TENIS", "SALÓN", "SEGURIDAD", "SISTEMAS", "SQUASH",
"STARTER", "SUBGERENCIA", "TABERNA", "TENIS", "TIENDA", "VESTIER", "ARCHIVO",
"AYB", "CARTERA", "CONTABILIDAD", "GERENCIA", "SST", "PROYECTOS", "STEWART",
"BAR PRINCIPAL", "OFICINA CALIDAD AMBIENTAL", "OFICINA CAJA GENERAL", "IRRIGATION",
"ADMINISTRACIÓN SEGURIDAD ARMY", "SIN UBICACIÓN", "ENFERMERÍA"
];

export const estructurasEquipos = {
  // ✅ 1. PC - COMPLETO Y CORREGIDO
  PC: {
    nombre: "Computadora",
    modeloBackend: "PC",
    secciones: [
      {
        titulo: "📋 Datos Básicos del Equipo",
        campos: [
          { nombre: "nombre_equipo", etiqueta: "Nombre Equipo", tipo: "text" },
          { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
          { nombre: "marca", etiqueta: "Marca", tipo: "text" },
          { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
          { nombre: "serie", etiqueta: "Serial", tipo: "text" },
          { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
        ]
      },
      {
        titulo: "🏷️ Identificación Física",
        campos: [
          { nombre: "placa", etiqueta: "Placa", tipo: "text" },
          { nombre: "placa_2014", etiqueta: "Placa (2014)", tipo: "text" },
          { nombre: "placa_homologada", etiqueta: "Placa Homologa", tipo: "text" }
        ]
      },
      {
        titulo: "📍 Ubicación del Equipo", 
        campos: [
          { 
            nombre: "ubicacion_general", 
            etiqueta: "Ubicación General", 
            tipo: "autocomplete",
            opciones: ubicacionesPredeterminadas
          },
          { 
            nombre: "area_dependiente", 
            etiqueta: "Dependiente Del Área", 
            tipo: "text"
          },
          { 
            nombre: "ubicacion_especifica", 
            etiqueta: "Ubicación Específica", 
            tipo: "text"
          },
          { 
            nombre: "ubicacion_anterior", 
            etiqueta: "Ubicación Anterior", 
            tipo: "text"
          }
        ]
      },
      {
        titulo: "👤 Usuario y Gestión",
        campos: [
          { nombre: "usuario_red", etiqueta: "Usuario / Rojo", tipo: "text" },
          { nombre: "usuario_red3", etiqueta: "Usuario / Red3", tipo: "text" },
          { nombre: "correo", etiqueta: "Correo", tipo: "email" },
          { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" },
          { nombre: "nombre_quien_entrega", etiqueta: "Nombre De Quien Entrega", tipo: "text" }
        ]
      },
      {
        titulo: "💻 Configuración de Software y Sistema",
        campos: [
          { nombre: "dominio", etiqueta: "Dominio", tipo: "text" },
          { nombre: "sistema_operativo", etiqueta: "Sistema Operativo", tipo: "text" },
          { nombre: "licencia_windows", etiqueta: "Licencia De Windows", tipo: "text" },
          { nombre: "software_zeus", etiqueta: "Software Zeus", tipo: "text" },
          { nombre: "antivirus", etiqueta: "Antivirus", tipo: "text" },
          { nombre: "version2", etiqueta: "Versión 2", tipo: "text" },
          { nombre: "verificacion_antiv", etiqueta: "Verificación Antivirus", tipo: "text" },
          { nombre: "activado", etiqueta: "Activado", tipo: "select", opciones: ["SI", "NO"] },
          { nombre: "office", etiqueta: "Oficina", tipo: "text" },
          { nombre: "version", etiqueta: "Versión", tipo: "text" }
        ]
      },
      {
        titulo: "🔧 Especificaciones Técnicas del Hardware",
        campos: [
          { nombre: "ram", etiqueta: "RAM", tipo: "text" },
          { nombre: "disco_duro", etiqueta: "Disco Duro", tipo: "text" },
          { nombre: "tipo_disco", etiqueta: "Tipo de Disco", tipo: "text" },
          { nombre: "procesador", etiqueta: "Procesador", tipo: "text" }
        ]
      },
      {
        titulo: "🔍 Estado y Mantenimiento",
        campos: [
          { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] },
          { nombre: "backup_claro", etiqueta: "Respaldo Claro", tipo: "select", opciones: ["SI", "NO"] },
          { nombre: "limpieza_temporales", etiqueta: "Verificado Limpieza Temporal", tipo: "text" },
          { nombre: "actualizacion_general", etiqueta: "Actualización General", tipo: "text" },
          { nombre: "actualizacion_antivirus", etiqueta: "Actualización Antivirus", tipo: "text" }
        ]
      },
      {
        titulo: "📅 Garantía y Soporte",
        campos: [
          { nombre: "fecha_inicio_garantia", etiqueta: "Fecha Inicio De Garantía", tipo: "date" },
          { nombre: "tiempo_garantia", etiqueta: "Tiempo De Garantía", tipo: "text" },
          { nombre: "fin_garantia", etiqueta: "Fin De Garantía", tipo: "date" }
        ]
      },
      {
        titulo: "📄 Formatos y Procesos Administrativos",
        campos: [
          { nombre: "formato_entrega", etiqueta: "Formato De Entrega", tipo: "text" },
          { nombre: "formato_traslado", etiqueta: "Formato De Traslado", tipo: "text" }
        ]
      },
      {
        titulo: "📝 Información Adicional",
        campos: [
          { nombre: "novedad", etiqueta: "Novedad", tipo: "text" },
          { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
          { nombre: "activo", etiqueta: "Activo", tipo: "select", opciones: ["SI", "NO"] },
          { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
        ]
      }
    ]
  },


  // ✅ 2. RADIO GENERAL - COMPLETO Y CORREGIDO
RADIO: {
  nombre: "Radio General",
  modeloBackend: "Radio",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "text" },
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física", 
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_anterior", 
          etiqueta: "Ubicación Anterior", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "👤 Usuario y Gestión",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" },
        { nombre: "acta_entrega", etiqueta: "Acta De Entrega", tipo: "text" },
        { nombre: "traslado", etiqueta: "Traslado", tipo: "text" }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento", 
      campos: [
        { nombre: "para_revisar_placa", etiqueta: "Para Revisar Placas", tipo: "text" },
        { nombre: "verificado_por_activos", etiqueta: "Verificado Por Activos", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "novedad", etiqueta: "Novedad", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"]},
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 3. RADIOS_SEGURIDAD - COMPLETO
RADIOS_SEGURIDAD: {
  nombre: "Radios Seguridad", 
  modeloBackend: "Radios_Seguridad",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 4. IMPRESORAS - COMPLETO
IMPRESORA: {
  nombre: "Impresoras",
  modeloBackend: "Impresoras", 
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "text" },
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa_2014", etiqueta: "Placa (2014)", tipo: "text" },
        { nombre: "placa", etiqueta: "Placa", tipo: "text" },
        { nombre: "placa_homologada", etiqueta: "Placa Homologa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_anterior", 
          etiqueta: "Ubicación Anterior", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "👤 Usuario y Gestión",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" },
        { nombre: "acta_entrega", etiqueta: "Acta De Entrega", tipo: "text" },
        { nombre: "acta_traslado", etiqueta: "Acta De Traslado", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"]},
        { nombre: "verificado_por_activos", etiqueta: "Verificado Por Activos", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "novedad", etiqueta: "Novedad", tipo: "text" },
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 5. MONITOR - COMPLETO
MONITOR: {
  nombre: "Monitor",
  modeloBackend: "Monitor",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" },
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa_2014", etiqueta: "Placa (2014)", tipo: "text" },
        { nombre: "placa", etiqueta: "Placa", tipo: "text" },
        { nombre: "placa_homologada", etiqueta: "Placa Homologa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_anterior", 
          etiqueta: "Ubicación Anterior", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] },
        { nombre: "verificado_por_activos", etiqueta: "Verificado", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "novedad", etiqueta: "Novedad", tipo: "text" },
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 6. UPS - COMPLETO
UPS: {
  nombre: "UPS",
  modeloBackend: "ups",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "cabidades", etiqueta: "Cavidades", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa_2014", etiqueta: "Placa (2014)", tipo: "text" },
        { nombre: "placa", etiqueta: "Placa", tipo: "text" },
        { nombre: "placa_homologada", etiqueta: "Placa Homologa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "ubicacion_anterior", 
          etiqueta: "Ubicación Anterior", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "👤 Usuario y Gestión",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" },
        { nombre: "acta_entrega", etiqueta: "Acta De Entrega", tipo: "text" }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] },
        { nombre: "verificado", etiqueta: "Verificado", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "novedad", etiqueta: "Novedad", tipo: "text" },
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 7. DECODIFICADOR - COMPLETO
DECODIFICADOR: {
  nombre: "Decodificador",
  modeloBackend: "Decodificadores",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "select", opciones: ["DIRECTV", "CLARO"] },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "numero_tarjeta", etiqueta: "Numero Tarjeta", tipo: "text" },
        { nombre: "id", etiqueta: "Id", tipo: "text" },
        { nombre: "suscripcion", etiqueta: "Suscripción", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 8. VARIOS - COMPLETO
VARIOS: {
  nombre: "Varios",
  modeloBackend: "Varios",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "dependencia", 
          etiqueta: "Dependencia", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 9. CAMARAS - COMPLETO
CAMARA: {
  nombre: "Cámaras",
  modeloBackend: "camaras",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "novedad", etiqueta: "Novedad", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] },
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 10. NVR_DVR - COMPLETO
NV_DVR: {
  nombre: "NVR, DVR",
  modeloBackend: "NV_DVR",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "dependencia", 
          etiqueta: "Dependencia", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "novedad", etiqueta: "Novedad", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] },
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 11. HUB_RECEPTOR_VIDEO - COMPLETO
HUB_RECEPTOR_VIDEO: {
  nombre: "Hub Receptor Video",
  modeloBackend: "HUB",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 12. RAICECOM - COMPLETO
RAICECOM: {
  nombre: "Raicecom",
  modeloBackend: "raicecom",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 13. ROUTER_INTERNET - COMPLETO
ROUTER_INTERNET: {
  nombre: "Router, Internet",
  modeloBackend: "router_internet",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 14. SWITCH - COMPLETO
SWITCH: {
  nombre: "Switch",
  modeloBackend: "switch",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "sistema_operativo", etiqueta: "Sistema Operativo", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" },
        { nombre: "placa_homologada", etiqueta: "Placa Homologada", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "verificado", etiqueta: "Verificado", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 15. TELEFONOS - COMPLETO
TELEFONO: {
  nombre: "Teléfono",
  modeloBackend: "telefonos",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "ip", etiqueta: "IP del equipo", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa_2014", etiqueta: "Placa (2014)", tipo: "text" },
        { nombre: "placa", etiqueta: "Placa Actual", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "👤 Usuario y Gestión",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA"] }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 16. TABLETS - COMPLETO
TABLET: {
  nombre: "Tablet",
  modeloBackend: "tablets",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "nombre", etiqueta: "Nombre", tipo: "text" },
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" },
        { nombre: "imei", etiqueta: "IMEI", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" },
        { nombre: "placa_homologada", etiqueta: "Placa Homologa", tipo: "text" }
      ]
    },
    {
      titulo: "💻 Especificaciones Técnicas y Software",
      campos: [
        { nombre: "ram", etiqueta: "RAM", tipo: "text" },
        { nombre: "disco_duro", etiqueta: "Disco Duro", tipo: "text" },
        { nombre: "tipo_disco", etiqueta: "Tipo De Disco", tipo: "text" },
        { nombre: "sistema_operativo", etiqueta: "Sistema Operativo", tipo: "text" },
        { nombre: "licencia_windows", etiqueta: "Licencia Windows", tipo: "text" },
        { nombre: "software", etiqueta: "Software", tipo: "text" },
        { nombre: "office", etiqueta: "Office", tipo: "text" },
        { nombre: "version", etiqueta: "Versión", tipo: "text" },
        { nombre: "antivirus", etiqueta: "Antivirus", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "👤 Usuario y Gestión",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Nombre Responsable", tipo: "text" }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA" ] },
        { nombre: "verificado_por_activos", etiqueta: "Verificado Por Activos", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "novedad", etiqueta: "Novedad", tipo: "text" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

// ✅ 17. LECTOR_CODIGOS - COMPLETO (¡EL ÚLTIMO!)
LECTOR_CODIGOS: {
  nombre: "Lector de Códigos",
  modeloBackend: "lector_codigos",
  secciones: [
    {
      titulo: "📋 Datos Básicos del Equipo",
      campos: [
        { nombre: "tipo_equipo", etiqueta: "Tipo De Equipo", tipo: "text" },
        { nombre: "marca", etiqueta: "Marca", tipo: "text" },
        { nombre: "modelo", etiqueta: "Modelo", tipo: "text" },
        { nombre: "serie", etiqueta: "Serial", tipo: "text" }
      ]
    },
    {
      titulo: "🏷️ Identificación Física",
      campos: [
        { nombre: "placa", etiqueta: "Placa", tipo: "text" }
      ]
    },
    {
      titulo: "📍 Ubicación del Equipo",
      campos: [
        { 
          nombre: "ubicacion_general", 
          etiqueta: "Ubicación General", 
          tipo: "autocomplete",
          opciones: ubicacionesPredeterminadas
        },
        { 
          nombre: "ubicacion_especifica", 
          etiqueta: "Ubicación Especifica", 
          tipo: "text"
        },
        { 
          nombre: "area_dependiente", 
          etiqueta: "Área Dependiente", 
          tipo: "text"
        }
      ]
    },
    {
      titulo: "👤 Usuario y Gestión",
      campos: [
        { nombre: "nombre_responsable", etiqueta: "Responsable", tipo: "text" },
        { nombre: "acta_entrega", etiqueta: "Acta De Entrega", tipo: "text" },
        { nombre: "traslado", etiqueta: "Traslado", tipo: "text" }
      ]
    },
    {
      titulo: "🔍 Estado y Mantenimiento",
      campos: [
        { nombre: "estado", etiqueta: "Estado", tipo: "select", opciones: ["🟢 ACTIVO","⬜ INACTIVO", "🟡 PENDIENTE", "🟪 MANTENIMENTO","🔴 BAJA" ] },
        { nombre: "verificado_por_activos", etiqueta: "Verificado Por Activos", tipo: "text" }
      ]
    },
    {
      titulo: "📝 Información Adicional",
      campos: [
        { nombre: "observaciones", etiqueta: "Observaciones", tipo: "textarea" },
        { nombre: "foto_url", etiqueta: "Foto", tipo: "file" }
      ]
    }
  ]
},

};





// ✅ TIPOS DE CAMPO SOPORTADOS
export const tiposCampo = {
  TEXT: "text",
  EMAIL: "email", 
  AUTOCOMPLETE: "autocomplete",
  SELECT: "select",
  TEXTAREA: "textarea",
  DATE: "date"
};

// ✅ Función para obtener estructura por tipo de equipo
export const obtenerEstructura = (tipoEquipo) => {
  if (!tipoEquipo) return estructurasEquipos.PC;
  
  const tipoNormalizado = tipoEquipo.toUpperCase()
    .replace(/\s+/g, '_')
    .replace(/[^A-Z0-9_]/g, '');
    
  return estructurasEquipos[tipoNormalizado] || estructurasEquipos.PC;
};



