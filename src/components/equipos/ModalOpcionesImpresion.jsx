import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import './ModalOpcionesImpresion.css';

const ModalOpcionesImpresion = ({ 
  isOpen, 
  onClose, 
  equipos, 
  onImprimir,
  onContinuarSinImagen,
  modoFormularioDirecto = false
}) => {
  
  //console.log('🔵🔵🔵 ModalOpcionesImpresion RENDERIZADO');
  //console.log('🔵 isOpen:', isOpen);
  //console.log('🔵 modoFormularioDirecto:', modoFormularioDirecto);
  //console.log('🔵 equipos length:', equipos.length);

  const [opcionSeleccionada, setOpcionSeleccionada] = useState('');
  const [isGenerando, setIsGenerando] = useState(false);
  
  // ✅ ESTADO MEJORADO - SIEMPRE mostrar formulario cuando es modo directo
  const [mostrarFormularioResponsable, setMostrarFormularioResponsable] = useState(false);
  const [opcionImpresionSeleccionada, setOpcionImpresionSeleccionada] = useState('');
  
  // ✅ DATOS FIJOS PARA LA ENTREGA (como lo necesitas)
  const datosEntregaFijos = {
    dependenciaEntrega: 'SISTEMAS',
    funcionarioEntrega: 'BRAYAN MANRIQUE', // ✅ CORREGIDO
    jefeDependencia: 'WILLMAR ROLONG',
    cargoEntrega: 'ANALISTA DE SISTEMAS'
  };

  // ✅ ESTADO DEL FORMULARIO SIMPLIFICADO - SOLO RESPONSABLE
  const [datosResponsable, setDatosResponsable] = useState({
    funcionarioResponsable: '',
    cedula: '',
    cargo: '',
    extension: '',
    area: '',
    email: '',
    jefeArea: '',
    ubicacionActivo: ''
  });

  // ✅ EFECTO MEJORADO - Mostrar formulario inmediatamente si es modo directo
  useEffect(() => {
    if (isOpen) {
      if (modoFormularioDirecto) {
        console.log('📝 MODO FORMULARIO DIRECTO - Mostrando formulario inmediatamente');
        setMostrarFormularioResponsable(true);
        setOpcionImpresionSeleccionada('con-fotos');
      } else {
        setMostrarFormularioResponsable(false);
        setOpcionImpresionSeleccionada('');
      }
    }
  }, [isOpen, modoFormularioDirecto]);

  const equiposSinImagen = equipos.filter(equipo => {
    const tieneFoto = equipo.foto_url && 
                     equipo.foto_url !== '' && 
                     equipo.foto_url !== 'null' && 
                     equipo.foto_url !== null;
    return !tieneFoto;
  });

  if (!isOpen) return null;

  const handleChangeResponsable = (e) => {
    const { name, value } = e.target;
    setDatosResponsable(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formularioValido = () => {
    const camposRequeridos = [
      'funcionarioResponsable', 
      'cedula', 
      'cargo', 
      'area', 
      'email',
      'jefeArea',
      'ubicacionActivo'
    ];
    
    return camposRequeridos.every(campo => 
      datosResponsable[campo] && datosResponsable[campo].trim() !== ''
    );
  };

  // ✅ FUNCIÓN PRINCIPAL CORREGIDA - CON DATOS DEL FORMULARIO
  const handleGenerarPDF = async (incluirFotos = false) => {
    setIsGenerando(true);
    try {
      console.log('🖨️ === INICIANDO GENERACIÓN DE PDF ===');
      console.log('👤 DATOS DEL RESPONSABLE:', datosResponsable);
      console.log('📦 DATOS DE ENTREGA FIJOS:', datosEntregaFijos);

      // ✅ COMBINAR DATOS DEL FORMULARIO + DATOS FIJOS
      const datosCompletosParaPDF = {
        // ✅ DATOS DEL FORMULARIO (RESPONSABLE)
        responsable: datosResponsable.funcionarioResponsable,
        cedula: datosResponsable.cedula,
        cargo: datosResponsable.cargo,
        extension: datosResponsable.extension,
        area: datosResponsable.area,
        email: datosResponsable.email,
        jefeArea: datosResponsable.jefeArea,
        ubicacion: datosResponsable.ubicacionActivo,
        
        // ✅ DATOS FIJOS (ENTREGA)
        dependenciaEntrega: datosEntregaFijos.dependenciaEntrega,
        funcionarioEntrega: datosEntregaFijos.funcionarioEntrega,
        jefeDependencia: datosEntregaFijos.jefeDependencia,
        cargoEntrega: datosEntregaFijos.cargoEntrega,
        
        // ✅ INFORMACIÓN ADICIONAL
        observaciones: `Acta de entrega - ${equipos.length} equipos`,
        fecha: new Date().toLocaleDateString('es-ES'),
        totalEquipos: equipos.length,
        conFotos: incluirFotos
      };

      console.log('📄 DATOS COMPLETOS PARA PDF:', datosCompletosParaPDF);

      // ✅ VERIFICAR QUE HAY DATOS DEL FORMULARIO
      if (!datosResponsable.funcionarioResponsable) {
        throw new Error('No se completaron los datos del responsable');
      }

      // ✅ LLAMADA AL SERVICIO
      await apiService.imprimirActaEquipos(equipos, datosCompletosParaPDF);
      
      console.log('✅ PDF generado exitosamente');
      alert(`✅ Acta generada exitosamente para ${datosResponsable.funcionarioResponsable}`);
      
      // ✅ LIMPIAR FORMULARIO Y CERRAR
      setDatosResponsable({
        funcionarioResponsable: '',
        cedula: '',
        cargo: '',
        extension: '',
        area: '',
        email: '',
        jefeArea: '',
        ubicacionActivo: ''
      });
      onClose();
      
    } catch (error) {
      console.error('❌ Error generando PDF:', error);
      alert('❌ Error al generar el acta: ' + error.message);
    } finally {
      setIsGenerando(false);
    }
  };

  // ✅ FUNCIÓN PARA CONTINUAR AL FORMULARIO
  const handleContinuarAFormulario = () => {
    if (!opcionSeleccionada) {
      alert('Por favor selecciona una opción');
      return;
    }

    if (opcionSeleccionada === 'agregar-imagen') {
      onImprimir();
    } else if (opcionSeleccionada === 'sin-imagen') {
      setOpcionImpresionSeleccionada('sin-fotos');
      setMostrarFormularioResponsable(true);
    }
  };

  // ✅ FUNCIÓN PARA GENERAR DESPUÉS DEL FORMULARIO
  const handleGenerarDespuesFormulario = () => {
    if (!formularioValido()) {
      alert('Por favor completa todos los campos requeridos del responsable');
      return;
    }
    
    const incluirFotos = opcionImpresionSeleccionada === 'con-fotos';
    console.log(`🖨️ Generando PDF: ${incluirFotos ? 'CON' : 'SIN'} fotos`);
    handleGenerarPDF(incluirFotos);
  };

  const handleRegresar = () => {
    if (modoFormularioDirecto) {
      onClose();
    } else {
      setMostrarFormularioResponsable(false);
      setOpcionImpresionSeleccionada('');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-opciones-impresion">
        <div className="modal-header">
          <h2>
            {mostrarFormularioResponsable 
              ? `📝 DATOS DEL RESPONSABLE` 
              : 'OPCIONES DE IMPRESIÓN'
            }
          </h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {mostrarFormularioResponsable ? (
            <div className="formulario-responsable">
      
              <div className="seccion-responsable">
                <h3>👤 INFORMACIÓN DEL RESPONSABLE QUE RECIBE</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>FUNCIONARIO RESPONSABLE *</label>
                    <input
                      type="text"
                      name="funcionarioResponsable"
                      value={datosResponsable.funcionarioResponsable}
                      onChange={handleChangeResponsable}
                      placeholder="Nombre completo del funcionario"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CÉDULA *</label>
                    <input
                      type="text"
                      name="cedula"
                      value={datosResponsable.cedula}
                      onChange={handleChangeResponsable}
                      placeholder="Número de cédula"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CARGO *</label>
                    <input
                      type="text"
                      name="cargo"
                      value={datosResponsable.cargo}
                      onChange={handleChangeResponsable}
                      placeholder="Cargo del funcionario"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>EXTENSIÓN</label>
                    <input
                      type="text"
                      name="extension"
                      value={datosResponsable.extension}
                      onChange={handleChangeResponsable}
                      placeholder="Número de extensión"
                    />
                  </div>
                  <div className="form-group">
                    <label>ÁREA *</label>
                    <input
                      type="text"
                      name="area"
                      value={datosResponsable.area}
                      onChange={handleChangeResponsable}
                      placeholder="Área o departamento"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>CORREO ELECTRÓNICO *</label>
                    <input
                      type="email"
                      name="email"
                      value={datosResponsable.email}
                      onChange={handleChangeResponsable}
                      placeholder="correo@empresa.com"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>JEFE DE ÁREA *</label>
                    <input
                      type="text"
                      name="jefeArea"
                      value={datosResponsable.jefeArea}
                      onChange={handleChangeResponsable}
                      placeholder="Nombre del jefe de área"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>UBICACIÓN DEL ACTIVO *</label>
                    <input
                      type="text"
                      name="ubicacionActivo"
                      value={datosResponsable.ubicacionActivo}
                      onChange={handleChangeResponsable}
                      placeholder="SEDE PRINCIPAL"
                      required
                    />
                  </div>
                </div>
              </div>

            

              <div className="resumen-equipos-impresion">
                <h4>📋 Resumen de la impresión:</h4>
                <div className="lista-equipos-resumen">
                  <p><strong>Total equipos:</strong> {equipos.length}</p>
                  <p><strong>Responsable:</strong> {datosResponsable.funcionarioResponsable || 'Pendiente'}</p>
                  <p><strong>Área:</strong> {datosResponsable.area || 'Pendiente'}</p>
                </div>
              </div>
            </div>
          ) : (
            // OPCIONES DE IMPRESIÓN (cuando hay equipos sin imagen)
            <>
              <div className="alerta-principal">
                <p>
                  <strong>{equiposSinImagen.length} equipo(s) no tienen fotos asociadas</strong>
                </p>
                <p>Selecciona cómo deseas proceder con la impresión:</p>
              </div>

              <div className="opciones-contenedor">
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
                              <strong>{equipo.serie || `SERIE-${index + 1000}`}</strong>
                              <span className="tipo-equipo">{equipo.tipo_equipo}</span>
                            </div>
                            <div className="equipo-detalles">
                              <span>{equipo.marca} {equipo.modelo}</span>
                              {equipo.placa && <span className="placa">Placa: {equipo.placa}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </label>
                </div>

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
                        <p className="info-text">
                          Generar el acta sin incluir imágenes de los equipos.
                        </p>
                        <div className="equipos-resumen">
                          <p><strong>Total de equipos:</strong> {equipos.length}</p>
                          <p><strong>Equipos sin imagen:</strong> {equiposSinImagen.length}</p>
                          <p><strong>Equipos con imagen:</strong> {equipos.length - equiposSinImagen.length}</p>
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          {mostrarFormularioResponsable ? (
            <>
              <button 
                className="btn-cancelar" 
                onClick={handleRegresar}
                disabled={isGenerando}
              >
                {modoFormularioDirecto ? 'Cancelar' : '← Regresar'}
              </button>
              <button 
                className="btn-continuar" 
                onClick={handleGenerarDespuesFormulario}
                disabled={!formularioValido() || isGenerando}
              >
                {isGenerando ? '🔄 Generando PDF...' : '📄 Generar Acta PDF'}
              </button>
            </>
          ) : (
            <>
              <button 
                className="btn-cancelar" 
                onClick={onClose}
                disabled={isGenerando}
              >
                Cancelar
              </button>
              <button 
                className="btn-continuar" 
                onClick={handleContinuarAFormulario}
                disabled={!opcionSeleccionada || isGenerando}
              >
                {opcionSeleccionada === 'agregar-imagen' ? 'Agregar Fotos' : 'Continuar →'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalOpcionesImpresion;