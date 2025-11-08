import React, { useState } from 'react';
import apiService from '../../services/apiService';
import './ModalOpcionesImpresion.css';

const ModalOpcionesImpresion = ({ 
  isOpen, 
  onClose, 
  equipos, 
  onImprimir,
  onContinuarSinImagen 
}) => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState('');
  const [isGenerando, setIsGenerando] = useState(false);
  const [tipoActa, setTipoActa] = useState('entrega');

  // ✅ Validación de fotos
  const equiposSinImagen = equipos.filter(equipo => {
    const tieneFoto = equipo.foto_url && 
                     equipo.foto_url !== '' && 
                     equipo.foto_url !== 'null' && 
                     equipo.foto_url !== null &&
                     equipo.foto_url !== undefined;
    return !tieneFoto;
  });

  if (!isOpen) return null;

  // ✅ FUNCIÓN PRINCIPAL CORREGIDA - CON DEBUG MEJORADO
  const handleGenerarActa = async (incluirFotos = false) => {
    setIsGenerando(true);
    try {
      console.log('🖨️ === INICIANDO GENERACIÓN DE PDF ===');

      // ✅ DEBUG DETALLADO DE LOS EQUIPOS
      console.log('🔍 EQUIPOS RECIBIDOS EN EL MODAL:');
      equipos.forEach((equipo, index) => {
        console.log(`📦 Equipo ${index + 1} - ANÁLISIS COMPLETO:`, {
          serie: equipo.serie || '❌ FALTA SERIE',
          tipo_equipo: equipo.tipo_equipo || '❌ FALTA TIPO_EQUIPO',
          marca: equipo.marca || '❌ FALTA MARCA', 
          modelo: equipo.modelo || '❌ FALTA MODELO',
          placa: equipo.placa || '❌ FALTA PLACA',
          placa_2014: equipo.placa_2014 || 'Sin placa 2014',
          placa_homologa: equipo.placa_homologa || 'Sin placa homologa',
          estado: equipo.estado || 'Sin estado',
          foto_url: equipo.foto_url || 'Sin foto',
          ubicacion: equipo.ubicacion || 'Sin ubicación',
          nombre_responsable: equipo.nombre_responsable || 'Sin responsable'
        });
      });

      // ✅ LLAMADA AL SERVICIO
      await apiService.imprimirActaEquipos(equipos, {
        responsable: 'FUNCIONARIO RESPONSABLE',
        area: 'SISTEMAS',
        email: 'funcionario@empresa.com', 
        cedula: '123456789',
        cargo: 'EMPLEADO',
        extension: '101',
        ubicacion: 'SEDE PRINCIPAL',
        observaciones: `Acta de ${tipoActa} - ${equipos.length} equipos`
      });
      
      console.log('✅ PDF generado exitosamente');
      alert(`✅ Acta de ${tipoActa} generada y descargada exitosamente`);
      
      onClose();
      
    } catch (error) {
      console.error('❌ Error en handleGenerarActa:', error);
      
      // ✅ MENSAJES DE ERROR MEJORADOS
      let mensajeUsuario = error.message;
      
      if (error.message.includes('422')) {
        mensajeUsuario = '❌ Error de validación: Verifica que TODOS los equipos tengan: PLACA, DESCRIPCIÓN, MARCA, MODELO y SERIE. Revisa la consola (F12) para ver qué campos faltan.';
      } else if (error.message.includes('404') || error.message.includes('not found')) {
        mensajeUsuario = '❌ El servidor no encontró el endpoint. Verifica la URL.';
      } else if (error.message.includes('500')) {
        mensajeUsuario = '❌ Error interno del servidor. Contacta al administrador.';
      } else if (error.message.includes('Network Error')) {
        mensajeUsuario = '❌ No se puede conectar al servidor. Verifica que el backend esté ejecutándose.';
      } else if (error.message.includes('timeout')) {
        mensajeUsuario = '⏰ El servidor tardó demasiado en responder. Intenta nuevamente.';
      }
      
      alert(mensajeUsuario);
    } finally {
      setIsGenerando(false);
    }
  };

  // ✅ FUNCIÓN TEMPORAL PARA PRUEBAS - CON DATOS 100% COMPLETOS
  const probarConUnEquipoFijo = async () => {
    try {
        console.log('🧪 === PROBANDO CON DATOS 100% COMPLETOS ===');
        
        // ✅ DATOS GARANTIZADOS - TODO COMPLETO
        const equipoPrueba = [{
            serie: "SERIE-PRUEBA-001",
            tipo_equipo: "LAPTOP", 
            marca: "LENOVO",
            modelo: "THINKPAD T480",
            placa: "PLACA-PRUEBA-001",
            placa_2014: "PLACA-2014-001",
            placa_homologa: "PLACA-HOMO-001",
            estado: "BUENO",
            foto_url: null,
            ubicacion: "OFICINA 101",
            nombre_responsable: "JUAN PEREZ"
        }];

        console.log('📋 Equipo de prueba - VERIFICACIÓN:', equipoPrueba[0]);

        await apiService.imprimirActaEquipos(equipoPrueba, {
            responsable: 'JUAN PEREZ',
            area: 'SISTEMAS',
            email: 'juan.perez@empresa.com', 
            cedula: '123456789',
            cargo: 'ANALISTA DE SISTEMAS',
            extension: '101',
            ubicacion: 'OFICINA PRINCIPAL',
            observaciones: 'PRUEBA CON DATOS 100% COMPLETOS - DEBERÍA FUNCIONAR'
        });
        
        alert('✅ Éxito! El PDF se generó con datos de prueba completos.');
        
    } catch (error) {
        console.error('❌ Error con datos de prueba completos:', error);
        alert('❌ Falló incluso con datos completos: ' + error.message);
    }
  };

  // ✅ FUNCIÓN PARA VER EQUIPOS EN CONSOLA
  const verEquiposEnConsola = () => {
    console.log('🔍 === VERIFICACIÓN MANUAL DE EQUIPOS ===');
    equipos.forEach((equipo, index) => {
      console.log(`📊 Equipo ${index + 1}:`, {
        'SERIE': equipo.serie || '❌ FALTA',
        'TIPO': equipo.tipo_equipo || '❌ FALTA', 
        'MARCA': equipo.marca || '❌ FALTA',
        'MODELO': equipo.modelo || '❌ FALTA',
        'PLACA': equipo.placa || '❌ FALTA',
        'ESTADO': equipo.estado || '⚠️ OPcional'
      });
    });
    alert('✅ Revisa la consola (F12) para ver qué campos faltan en los equipos');
  };

  // ✅ Funciones de impresión
  const handleImprimirConImagenes = async () => {
    try {
      const equiposSinFoto = equipos.filter(equipo => !equipo.foto_url);
      if (equiposSinFoto.length > 0) {
        onImprimir();
      } else {
        await handleGenerarActa(true);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      alert('Error: ' + error.message);
    }
  };

  const handleImprimirSinImagenes = async () => {
    await handleGenerarActa(false);
  };

  const handleContinuar = () => {
    if (!opcionSeleccionada) {
      alert('Por favor selecciona una opción');
      return;
    }

    if (opcionSeleccionada === 'sin-imagen') {
      handleImprimirSinImagenes();
    } else if (opcionSeleccionada === 'agregar-imagen') {
      onImprimir();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-opciones-impresion">
        <div className="modal-header">
          <h2>OPCIONES DE IMPRESIÓN</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* ✅ BOTONES DE DEBUG - TEMPORALES */}
          <div style={{textAlign: 'center', marginBottom: '15px', display: 'flex', gap: '10px', justifyContent: 'center'}}>
            <button 
              onClick={probarConUnEquipoFijo}
              style={{
                background: '#27ae60', 
                color: 'white', 
                padding: '8px 16px',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              🧪 Probar con 1 Equipo COMPLETO
            </button>
            <button 
              onClick={verEquiposEnConsola}
              style={{
                background: '#e67e22', 
                color: 'white', 
                padding: '8px 16px',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              🔍 Ver Equipos en Consola
            </button>
          </div>

          {/* ✅ Selector de tipo de acta */}
          <div className="selector-tipo-acta">
            <label style={{color: '#333', fontWeight: 'bold'}}>Tipo de Acta:</label>
            <select 
              value={tipoActa} 
              onChange={(e) => setTipoActa(e.target.value)}
              className="select-tipo-acta"
              disabled={isGenerando}
              style={{color: '#333', backgroundColor: 'white'}}
            >
              <option value="entrega" style={{color: '#333'}}>📄 Acta de Entrega</option>
              <option value="recepcion" style={{color: '#333'}}>📥 Acta de Recepción</option>
              <option value="devolucion" style={{color: '#333'}}>🔄 Acta de Devolución</option>
              <option value="inventario" style={{color: '#333'}}>📋 Acta de Inventario</option>
            </select>
          </div>

          <div className="alerta-principal">
            <p>
              <strong>{equiposSinImagen.length} equipo(s) no tienen fotos asociadas</strong>
            </p>
            <p>Selecciona cómo deseas proceder con la impresión:</p>
          </div>

          <div className="opciones-contenedor">
            {/* OPCIÓN 1: AGREGAR FOTOS - DISEÑO ORIGINAL */}
            <div className="opcion-columna">
              <label className="opcion-radio">
                <input
                  type="radio"
                  name="opcionImpresion"
                  value="agregar-imagen"
                  checked={opcionSeleccionada === 'agregar-imagen'}
                  onChange={(e) => setOpcionSeleccionada(e.target.value)}
                  disabled={isGenerando}
                />
                <div className="opcion-content">
                  <h3>📸 AGREGAR FOTOS FALTANTES</h3>
                  <div className="equipos-lista">
                    <p className="lista-titulo">Equipos sin imagen:</p>
                    {equiposSinImagen.map((equipo, index) => (
                      <div key={index} className="equipo-info-completa">
                        <div className="equipo-header">
                          <strong style={{color: '#333'}}>{equipo.serie || `SERIE-${index + 1000}`}</strong>
                          <span className="tipo-equipo" style={{color: '#333'}}>{equipo.tipo_equipo}</span>
                        </div>
                        <div className="equipo-detalles">
                          <span style={{color: '#333'}}>{equipo.marca} {equipo.modelo}</span>
                          {equipo.placa && <span className="placa" style={{color: '#333'}}>Placa: {equipo.placa}</span>}
                        </div>
                        <div className="equipo-ubicacion" style={{color: '#333'}}>
                          📍 {equipo.ubicacion_general || equipo.ubicacion || 'Sin ubicación'}
                        </div>
                        <div className="equipo-responsable" style={{color: '#333'}}>
                          👤 {equipo.nombre_responsable || 'Sin responsable'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </label>
            </div>

            {/* OPCIÓN 2: IMPRIMIR SIN FOTOS - DISEÑO ORIGINAL */}
            <div className="opcion-columna">
              <label className="opcion-radio">
                <input
                  type="radio"
                  name="opcionImpresion"
                  value="sin-imagen"
                  checked={opcionSeleccionada === 'sin-imagen'}
                  onChange={(e) => setOpcionSeleccionada(e.target.value)}
                  disabled={isGenerando}
                />
                <div className="opcion-content">
                  <h3>🖨️ IMPRIMIR SIN FOTOS</h3>
                  <div className="imprimir-info">
                    <p className="info-text" style={{color: '#333'}}>
                      Generar el acta sin incluir imágenes de los equipos. 
                      Los espacios de fotos aparecerán en blanco en el documento PDF.
                    </p>
                    <div className="equipos-resumen">
                      <p style={{color: '#333'}}><strong>Total de equipos a imprimir:</strong> {equipos.length}</p>
                      <p style={{color: '#333'}}><strong>Equipos sin imagen:</strong> {equiposSinImagen.length}</p>
                      <p style={{color: '#333'}}><strong>Equipos con imagen:</strong> {equipos.length - equiposSinImagen.length}</p>
                      <p style={{color: '#333'}}><strong>Tipo de acta:</strong> {tipoActa.toUpperCase()}</p>
                    </div>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Información adicional - DISEÑO ORIGINAL */}
          <div className="informacion-adicional">
            <h4 style={{color: '#333'}}>📋 Resumen de Equipos Seleccionados</h4>
            <div className="resumen-equipos">
              <div className="resumen-columna">
                <h5 style={{color: '#333'}}>Equipos con Imagen ✅ ({equipos.filter(eq => eq.foto_url).length})</h5>
                {equipos.filter(eq => eq.foto_url).slice(0, 5).map((equipo, index) => (
                  <div key={index} className="equipo-resumen" style={{color: '#333'}}>
                    • {equipo.serie} - {equipo.marca} {equipo.modelo}
                  </div>
                ))}
                {equipos.filter(eq => eq.foto_url).length > 5 && (
                  <div className="mas-equipos" style={{color: '#333'}}>... y {equipos.filter(eq => eq.foto_url).length - 5} más</div>
                )}
              </div>
              
              <div className="resumen-columna">
                <h5 style={{color: '#333'}}>Equipos sin Imagen ⚠️ ({equiposSinImagen.length})</h5>
                {equiposSinImagen.slice(0, 5).map((equipo, index) => (
                  <div key={index} className="equipo-resumen sin-imagen" style={{color: '#333'}}>
                    • {equipo.serie} - {equipo.marca} {equipo.modelo}
                  </div>
                ))}
                {equiposSinImagen.length > 5 && (
                  <div className="mas-equipos" style={{color: '#333'}}>... y {equiposSinImagen.length - 5} más</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button 
            className="btn-cancelar" 
            onClick={onClose}
            disabled={isGenerando}
          >
            Cancelar
          </button>
          <button 
            className="btn-continuar" 
            onClick={handleContinuar}
            disabled={!opcionSeleccionada || isGenerando}
          >
            {isGenerando ? '🔄 Generando PDF...' : 
             opcionSeleccionada === 'agregar-imagen' ? 'Agregar Fotos' : 'Generar Acta PDF'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalOpcionesImpresion;