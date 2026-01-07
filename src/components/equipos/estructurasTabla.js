// src/components/equipos/estructurasTabla.js

// Estructuras completas de tablas para todos los equipos

export const estructurasTabla = {
  // ===== PC ===== (TABLA: PC)
  'PC': [
    { campo: 'nombre_equipo', label: 'NOMBRE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECÍFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'placa_2014', label: 'PLACA (2014)', tipo: 'texto', fija: false },
    { campo: 'placa_homologada', label: 'PLACA HOMOLOGADA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'ubicacion_anterior', label: 'UBICACIÓN ANTERIOR', tipo: 'texto', fija: false },
    { campo: 'usuario_red', label: 'USUARIO / ROJO', tipo: 'texto', fija: false },
    { campo: 'usuario_red3', label: 'USUARIO / RED3', tipo: 'texto', fija: false },
    { campo: 'correo', label: 'CORREO', tipo: 'texto', fija: false },
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'nombre_quien_entrega', label: 'NOMBRE DE QUIEN ENTREGA', tipo: 'texto', fija: false },
    { campo: 'dominio', label: 'DOMINIO', tipo: 'texto', fija: false },
    { campo: 'sistema_operativo', label: 'SISTEMA OPERATIVO', tipo: 'texto', fija: false },
    { campo: 'licencia_windows', label: 'LICENCIA DE WINDOWS', tipo: 'texto', fija: false },
    { campo: 'software_zeus', label: 'SOFTWARE ZEUS', tipo: 'boolean', fija: false },
    { campo: 'antivirus', label: 'ANTIVIRUS', tipo: 'boolean', fija: false },
    { campo: 'version2', label: 'VERSIÓN 2', tipo: 'texto', fija: false },
    { campo: 'verificacion_antiv', label: 'VERIFICACIÓN ANTIVIRUS', tipo: 'boolean', fija: false },
    { campo: 'activado', label: 'ACTIVADO', tipo: 'boolean', fija: false },
    { campo: 'office', label: 'OFICINA', tipo: 'texto', fija: false },
    { campo: 'version', label: 'VERSIÓN', tipo: 'texto', fija: false },
    { campo: 'ram', label: 'RAM', tipo: 'texto', fija: false },
    { campo: 'disco_duro', label: 'DISCO DURO', tipo: 'texto', fija: false },
    { campo: 'tipo_disco', label: 'TIPO DE DISCO', tipo: 'texto', fija: false },
    { campo: 'procesador', label: 'PROCESADOR', tipo: 'texto', fija: false },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'backup_claro', label: 'RESPALDO CLARO', tipo: 'boolean', fija: false },
    { campo: 'limpieza_temporales', label: 'VERIFICADO LIMPIEZA TEMPORAL', tipo: 'boolean', fija: false },
    { campo: 'actualizacion_general', label: 'ACTUALIZACIÓN GENERAL', tipo: 'boolean', fija: false },
    { campo: 'actualizacion_antivirus', label: 'ACTUALIZACIÓN ANTIVIRUS', tipo: 'boolean', fija: false },
    { campo: 'fecha_inicio_garantia', label: 'FECHA INICIO DE GARANTÍA', tipo: 'fecha', fija: false },
    { campo: 'tiempo_garantia', label: 'TIEMPO DE GARANTÍA', tipo: 'texto', fija: false },
    { campo: 'fin_garantia', label: 'FIN DE GARANTÍA', tipo: 'fecha', fija: false },
    { campo: 'formato_entrega', label: 'FORMATO DE ENTREGA', tipo: 'texto', fija: false },
    { campo: 'formato_traslado', label: 'FORMATO DE TRASLADO', tipo: 'texto', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'activo', label: 'ACTIVO', tipo: 'boolean', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== RADIO ===== (TABLA: Radios)
  'RADIO': [
    { campo: 'nombre', label: 'NOMBRE', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'ubicacion_anterior', label: 'UBICACIÓN ANTERIOR', tipo: 'texto', fija: false },
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'acta_entrega', label: 'ACTA DE ENTREGA', tipo: 'texto', fija: false },
    { campo: 'traslado', label: 'TRASLADO', tipo: 'texto', fija: false },
    { campo: 'para_revisar_placa', label: 'PARA REVISAR PLACAS', tipo: 'boolean', fija: false },
    { campo: 'verificado_por_activos', label: 'VERIFICADO POR ACTIVOS', tipo: 'boolean', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== RADIOS SEGURIDAD ===== (TABLA: Radios_Seguridad)
  'RADIOS_SEGURIDAD': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== IMPRESORA ===== (TABLA: Impresoras)
  'IMPRESORA': [
    { campo: 'nombre', label: 'NOMBRE', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa_2014', label: 'PLACA (2014)', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'placa_homologada', label: 'PLACA HOMOLOGADA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'ubicacion_anterior', label: 'UBICACIÓN ANTERIOR', tipo: 'texto', fija: false },
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'acta_entrega', label: 'ACTA DE ENTREGA', tipo: 'texto', fija: false },
    { campo: 'acta_traslado', label: 'ACTA DE TRASLADO', tipo: 'texto', fija: false },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'verificado_por_activos', label: 'VERIFICADO POR ACTIVOS', tipo: 'boolean', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== MONITOR ===== (TABLA: Monitor)
  'MONITOR': [
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa_2014', label: 'PLACA (2014)', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'placa_homologada', label: 'PLACA HOMOLOGADA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'ubicacion_anterior', label: 'UBICACIÓN ANTERIOR', tipo: 'texto', fija: false },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'verificado', label: 'VERIFICADO', tipo: 'boolean', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== UPS ===== (TABLA: Ups)
  'UPS': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'cabidades', label: 'CAVIDADES', tipo: 'texto', fija: false },
    { campo: 'placa_2014', label: 'PLACA (2014)', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'placa_homologada', label: 'PLACA HOMOLOGADA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'ubicacion_anterior', label: 'UBICACIÓN ANTERIOR', tipo: 'texto', fija: false },
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'acta_entrega', label: 'ACTA DE ENTREGA', tipo: 'texto', fija: false },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'verificado', label: 'VERIFICADO', tipo: 'boolean', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== DECODIFICADOR ===== (TABLA: Decodificadores)
  'DECODIFICADOR': [
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO EQUIPO', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'numero_tarjeta', label: 'NUMERO TARJETA', tipo: 'texto', fija: false },
    { campo: 'id', label: 'ID', tipo: 'texto', fija: false },
    { campo: 'suscripcion', label: 'SUSCRIPCIÓN', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== VARIOS ===== (TABLA: Varios)
  'VARIOS': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'dependencia', label: 'DEPENDENCIA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== CAMARA ===== (TABLA: Camaras)
  'CAMARA': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== NV_DVR ===== (TABLA: NV_DVR)
  'NV_DVR': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'dependencias', label: 'DEPENDENCIA', tipo: 'texto', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== HUB_RECEPTOR_VIDEO ===== (TABLA: HUB)
  'HUB_RECEPTOR_VIDEO': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== RAICECOM ===== (TABLA: Raicecom)
  'RAICECOM': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== ROUTER_INTERNET ===== (TABLA: ROUTER_INTERNET)
  'ROUTER_INTERNET': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== SWITCH ===== (TABLA: Switch)
  'SWITCH': [
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'sistema_operativo', label: 'SISTEMA OPERATIVO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'placa_homologada', label: 'PLACA HOMOLOGADA', tipo: 'texto', fija: false },
    { campo: 'verificado', label: 'VERIFICADO', tipo: 'boolean', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== TELEFONO ===== (TABLA: Telefonos)
  'TELEFONO': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa_2014', label: 'PLACA (2014)', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA ACTUAL', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== TABLET ===== (TABLA: Tablets)
  'TABLET': [
    { campo: 'nombre', label: 'NOMBRE', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'imei', label: 'IMEI', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'placa_homologada', label: 'PLACA HOMOLOGADA', tipo: 'texto', fija: false },
    { campo: 'ram', label: 'RAM', tipo: 'texto', fija: false },
    { campo: 'disco_duro', label: 'DISCO DURO', tipo: 'texto', fija: false },
    { campo: 'tipo_disco', label: 'TIPO DE DISCO', tipo: 'texto', fija: false },
    { campo: 'sistema_operativo', label: 'SISTEMA OPERATIVO', tipo: 'texto', fija: false },
    { campo: 'licencia_windows', label: 'LICENCIA WINDOWS', tipo: 'texto', fija: false },
    { campo: 'software', label: 'SOFTWARE', tipo: 'texto', fija: false },
    { campo: 'office', label: 'OFFICE', tipo: 'boolean', fija: false },
    { campo: 'version', label: 'VERSIÓN', tipo: 'texto', fija: false },
    { campo: 'antivirus', label: 'ANTIVIRUS', tipo: 'boolean', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'verificado_por_activos', label: 'VERIFICADO POR ACTIVOS', tipo: 'boolean', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== LECTOR_CODIGOS ===== (TABLA: Lector_Codigos)
  'LECTOR_CODIGOS': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'nombre_responsable', label: 'RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'acta_entrega', label: 'ACTA DE ENTREGA', tipo: 'texto', fija: false },
    { campo: 'traslado', label: 'TRASLADO', tipo: 'texto', fija: false },
    { campo: 'estado', label: 'ESTADO', tipo: 'estado', fija: false },
    { campo: 'verificado_por_activos', label: 'VERIFICADO POR ACTIVOS', tipo: 'boolean', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ]
};

//-------------------------------------------------------------------------------------------

// Función helper para obtener estructura por tipo
export const obtenerEstructuraPorTipo = (tipo) => {
  // Si el tipo existe exactamente en la estructura
  if (estructurasTabla[tipo]) {
    return estructurasTabla[tipo];
  }
  
  // Buscar variantes del tipo
  const tipoUpper = tipo.toUpperCase();
  const tiposDisponibles = Object.keys(estructurasTabla);
  
  for (const tipoDisponible of tiposDisponibles) {
    if (tipoDisponible.toUpperCase() === tipoUpper) {
      return estructurasTabla[tipoDisponible];
    }
  }
  
  // Si no encuentra nada, devolver estructura de PC
  console.warn(`⚠️ No se encontró estructura para "${tipo}", usando PC por defecto`);
  return estructurasTabla.PC || [];
};

//-------------------------------------------------------------------------------------------

// Función para obtener solo columnas fijas
export const obtenerColumnasFijas = (tipo) => {
  const estructura = obtenerEstructuraPorTipo(tipo);
  return estructura.filter(col => col.fija);
};

// Función para obtener columnas dinámicas
export const obtenerColumnasDinamicas = (tipo) => {
  const estructura = obtenerEstructuraPorTipo(tipo);
  return estructura.filter(col => !col.fija);
};

//-------------------------------------------------------------------------------------------

// ✅ FUNCIÓN MODIFICADA: Asegurar que columnas importantes SIEMPRE estén visibles
export const obtenerColumnasDinamicasParaTipo = (tipoInterfaz, datosEjemplo = []) => {
  console.log(`🔍 Obteniendo columnas para: ${tipoInterfaz}`);
  
  // Obtener TODAS las columnas del tipo
  const todasLasColumnas = obtenerEstructuraPorTipo(tipoInterfaz);
  
  console.log(`📋 Columnas totales para ${tipoInterfaz}: ${todasLasColumnas.length}`);
  
  // ✅ DEFINIR COLUMNAS CRÍTICAS que SIEMPRE deben mostrarse
  const columnasCriticas = [
    'serie', 'marca', 'modelo', 'ubicacion', 'responsable', 
    'estado', 'placa', 'ip', 'nombre_equipo', 'area_dependiente'
  ];
  
  // Filtrar columnas críticas que existen en la estructura
  const columnasCriticasFiltradas = todasLasColumnas.filter(col => 
    columnasCriticas.includes(col.campo)
  );
  
  // Obtener otras columnas (no críticas)
  const otrasColumnas = todasLasColumnas.filter(col => 
    !columnasCriticas.includes(col.campo)
  );
  
  // Para no sobrecargar, tomar algunas columnas no críticas
  const otrasColumnasLimitadas = otrasColumnas.slice(0, 10);
  
  // Combinar: críticas + algunas no críticas
  const columnasFinales = [...columnasCriticasFiltradas, ...otrasColumnasLimitadas];
  
  console.log(`📊 Mostrando ${columnasFinales.length} columnas totales`);
  console.log(`🎯 Columnas críticas (${columnasCriticasFiltradas.length}):`, columnasCriticasFiltradas.map(c => c.campo));
  console.log(`🎯 Otras columnas (${otrasColumnasLimitadas.length}):`, otrasColumnasLimitadas.map(c => c.campo));
  
  return columnasFinales;
};

//-------------------------------------------------------------------------------------------

// ✅ FUNCIÓN SIMPLIFICADA: Para obtener todas las columnas sin filtrar
export const obtenerTodasLasColumnasParaTipo = (tipoInterfaz) => {
  return obtenerEstructuraPorTipo(tipoInterfaz);
};