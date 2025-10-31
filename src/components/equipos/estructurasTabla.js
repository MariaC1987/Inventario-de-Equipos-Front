// Estructuras completas de tablas para todos los equipos - NOMBRES EXACTOS DEL BACKEND
export const estructurasTabla = {
  // ===== PC =====
  'PC': [
    { campo: 'nombre_equipo', label: 'NOMBRE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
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

  // ===== RADIO =====
  'RADIO': [
    { campo: 'nombre', label: 'NOMBRE', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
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

  // ===== RADIOS SEGURIDAD =====
  'RADIOS_SEGURIDAD': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'area_dependiente', label: 'ÁREA DEPENDIENTE', tipo: 'texto', fija: true },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== IMPRESORA =====
  'IMPRESORA': [
    { campo: 'nombre', label: 'NOMBRE', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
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

  // ===== MONITOR =====
  'MONITOR': [
    { campo: 'nombre_responsable', label: 'NOMBRE RESPONSABLE', tipo: 'texto', fija: true },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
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
    { campo: 'verificado_por_activos', label: 'VERIFICADO', tipo: 'boolean', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== UPS =====
  'UPS': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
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

  // ===== DECODIFICADOR =====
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

  // ===== VARIOS =====
  'VARIOS': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'dependencia', label: 'DEPENDENCIA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== CAMARA =====
  'CAMARA': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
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

  // ===== NV_DVR =====
  'NV_DVR': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'dependencia', label: 'DEPENDENCIA', tipo: 'texto', fija: false },
    { campo: 'novedad', label: 'NOVEDAD', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== HUB_RECEPTOR_VIDEO =====
  'HUB_RECEPTOR_VIDEO': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== RAICECOM =====
  'RAICECOM': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== ROUTER_INTERNET =====
  'ROUTER_INTERNET': [
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
    { campo: 'ubicacion_especifica', label: 'UBICACIÓN ESPECIFICA', tipo: 'texto', fija: false },
    { campo: 'marca', label: 'MARCA', tipo: 'texto', fija: true },
    { campo: 'modelo', label: 'MODELO', tipo: 'texto', fija: true },
    { campo: 'serie', label: 'SERIAL', tipo: 'texto', fija: true },
    { campo: 'ip', label: 'IP DEL EQUIPO', tipo: 'texto', fija: false },
    { campo: 'placa', label: 'PLACA', tipo: 'texto', fija: false },
    { campo: 'observaciones', label: 'OBSERVACIONES', tipo: 'texto', fija: false },
    { campo: 'foto_url', label: 'FOTO', tipo: 'imagen', fija: false }
  ],

  // ===== SWITCH =====
  'SWITCH': [
    { campo: 'ubicacion', label: 'UBICACIÓN', tipo: 'texto', fija: true },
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

  // ===== TELEFONO =====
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

  // ===== TABLET =====
  'TABLET': [
    { campo: 'nombre', label: 'NOMBRE', tipo: 'texto', fija: false },
    { campo: 'tipo_equipo', label: 'TIPO DE EQUIPO', tipo: 'texto', fija: false },
    { campo: 'ubicacion_general', label: 'UBICACIÓN GENERAL', tipo: 'texto', fija: true },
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

  // ===== LECTOR_CODIGOS =====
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

// Función helper para obtener estructura por tipo
export const obtenerEstructuraPorTipo = (tipo) => {
  return estructurasTabla[tipo] || [];
};

// Función para obtener solo columnas fijas
export const obtenerColumnasFijas = (tipo) => {
  const estructura = estructurasTabla[tipo] || [];
  return estructura.filter(col => col.fija);
};

// Función para obtener columnas dinámicas
export const obtenerColumnasDinamicas = (tipo) => {
  const estructura = estructurasTabla[tipo] || [];
  return estructura.filter(col => !col.fija);
};