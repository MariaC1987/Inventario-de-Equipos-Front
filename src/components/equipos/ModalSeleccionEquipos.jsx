import React, { useState, useEffect } from 'react';
import './ModalSeleccionEquipos.css';

// ✅ FUNCIÓN CORREGIDA - MÁS FLEXIBLE Y CON MEJOR DEBUG
const tieneImagenValida = (fotoUrl) => {
    if (!fotoUrl) return false;
    if (typeof fotoUrl !== 'string') return false;
    
    // Limpiar y normalizar la URL
    const urlLimpia = fotoUrl.trim().toLowerCase();
    
    if (urlLimpia === 'null' || urlLimpia === 'undefined' || urlLimpia === '' || urlLimpia === 'sin imagen') {
        return false;
    }
    
    // ✅ PATRONES MÁS FLEXIBLES PARA DETECTAR IMÁGENES
    const patronesImagen = [
        /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)(\?.*)?$/i, // Extensiones de imagen
        /^\/static\/images\//i, // Rutas estáticas
        /^\/uploads\//i, // Rutas de uploads
        /^http.*\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)(\?.*)?$/i, // URLs con extensiones
        /^blob:/, // URLs blob
        /^data:image\//, // Data URLs
        /\/images\//, // Cualquier ruta que contenga /images/
        /\/fotos\//, // Cualquier ruta que contenga /fotos/
        /\/uploads\// // Cualquier ruta que contenga /uploads/
    ];
    
    return patronesImagen.some(patron => patron.test(fotoUrl));
};

// ✅ COMPONENTE MEJORADO CON MEJOR VISUALIZACIÓN
const ModalSeleccionEquipos = ({ isOpen, onClose, equipos, onConfirm }) => {
  const [equiposSeleccionados, setEquiposSeleccionados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [tipoBusqueda, setTipoBusqueda] = useState('serial');

  useEffect(() => {
    if (isOpen) {
      // ✅ INICIALIZAR CON DEBUG MEJORADO
      const equiposIniciales = equipos.map(equipo => ({ 
        ...equipo, 
        seleccionado: false
      }));
      
      setEquiposSeleccionados(equiposIniciales);
      setBusqueda('');
      
      // ✅ DEBUG DETALLADO DE IMÁGENES
      console.log('🔍 DEBUG DETALLADO DE IMÁGENES EN EQUIPOS:');
      equipos.forEach((equipo, index) => {
        const tieneImagen = tieneImagenValida(equipo.foto_url);
        console.log(`   Equipo ${index + 1}:`, {
          serie: equipo.serie,
          foto_url: equipo.foto_url,
          tieneImagen: tieneImagen,
          tipo: typeof equipo.foto_url
        });
      });
      
      const equiposConImagen = equipos.filter(equipo => tieneImagenValida(equipo.foto_url));
      console.log('📊 RESUMEN FINAL:');
      console.log('   - Total equipos:', equipos.length);
      console.log('   - Equipos con imagen:', equiposConImagen.length);
      console.log('   - Equipos sin imagen:', equipos.length - equiposConImagen.length);
    }
  }, [isOpen, equipos]);

  const equiposFiltrados = busqueda 
    ? equiposSeleccionados.filter(equipo => {
        const termino = busqueda.toLowerCase();
        if (tipoBusqueda === 'serial') {
          return equipo.serie?.toLowerCase().includes(termino);
        } else {
          return equipo.placa?.toLowerCase().includes(termino);
        }
      })
    : equiposSeleccionados;

  const toggleEquipo = (equipoId) => {
    setEquiposSeleccionados(prev => 
      prev.map(equipo => 
        equipo.id === equipoId 
          ? { ...equipo, seleccionado: !equipo.seleccionado }
          : equipo
      )
    );
  };

  const handleFilaClick = (equipoId, event) => {
    if (event.target.type !== 'checkbox') {
      toggleEquipo(equipoId);
    }
  };

  const toggleTodos = () => {
    const todosSeleccionados = equiposFiltrados.every(eq => eq.seleccionado);
    
    setEquiposSeleccionados(prev =>
      prev.map(equipo => {
        const estaEnFiltrados = equiposFiltrados.some(eq => eq.id === equipo.id);
        return {
          ...equipo,
          seleccionado: estaEnFiltrados ? !todosSeleccionados : equipo.seleccionado
        };
      })
    );
  };

  const handleConfirmar = () => {
    const equiposParaImprimir = equiposSeleccionados
      .filter(eq => eq.seleccionado)
      .map(({ seleccionado, ...equipo }) => equipo);
    
    if (equiposParaImprimir.length === 0) {
      alert('Por favor selecciona al menos un equipo');
      return;
    }
    
    // ✅ DEBUG FINAL DE SELECCIÓN
    console.log('✅ EQUIPOS SELECCIONADOS PARA IMPRIMIR:');
    equiposParaImprimir.forEach((equipo, index) => {
      console.log(`   ${index + 1}. ${equipo.serie} - Imagen: ${tieneImagenValida(equipo.foto_url) ? '✅' : '❌'} - URL: ${equipo.foto_url}`);
    });
    
    const conImagen = equiposParaImprimir.filter(eq => tieneImagenValida(eq.foto_url)).length;
    console.log(`📊 RESUMEN: ${conImagen} con imagen, ${equiposParaImprimir.length - conImagen} sin imagen`);
    
    onConfirm(equiposParaImprimir);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-seleccion-equipos">
        <div className="modal-header">
          <h2>SELECCIONAR EQUIPOS PARA IMPRIMIR</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* Búsqueda Rápida */}
          <div className="busqueda-rapida">
            <div className="busqueda-header">
              <h3>Buscar Equipos</h3>
              <div className="tipo-busqueda">
                <label>
                  <input
                    type="radio"
                    value="serial"
                    checked={tipoBusqueda === 'serial'}
                    onChange={(e) => setTipoBusqueda(e.target.value)}
                  />
                  Por Serial
                </label>
                <label>
                  <input
                    type="radio"
                    value="placa"
                    checked={tipoBusqueda === 'placa'}
                    onChange={(e) => setTipoBusqueda(e.target.value)}
                  />
                  Por Placa
                </label>
              </div>
            </div>
            
            <input
              type="text"
              placeholder={`Buscar por ${tipoBusqueda === 'serial' ? 'serial' : 'placa'}...`}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input-busqueda"
            />
            
            <div className="info-busqueda">
              {busqueda ? (
                <p>Mostrando {equiposFiltrados.length} equipos de {equipos.length}</p>
              ) : (
                <p>Mostrando {equiposFiltrados.length} de {equipos.length} equipos</p>
              )}
            </div>
          </div>

          {/* Información Mejorada */}
          <div className="pregunta-confirmacion">
            <p>
              💡 <strong>Selecciona manualmente los equipos que deseas imprimir</strong>
            </p>
            <p className="info-subtitulo">
              <span className="foto-existe-ejemplo">✅ Con foto</span> | 
              <span className="foto-falta-ejemplo"> ❌ Sin foto</span>
            </p>
          </div>

          <div className="seleccion-rapida">
            <button 
              className="btn-seleccionar-todos"
              onClick={toggleTodos}
              disabled={equiposFiltrados.length === 0}
            >
              {equiposFiltrados.length > 0 && equiposFiltrados.every(eq => eq.seleccionado) 
                ? '❌ Deseleccionar Todos' 
                : '✅ Seleccionar Todos Visibles'
              }
            </button>
            <span className="contador-seleccionados">
              {equiposSeleccionados.filter(eq => eq.seleccionado).length} equipos seleccionados
            </span>
          </div>

          <div className="lista-equipos-container">
            <h3>LISTA DE EQUIPOS DISPONIBLES</h3>
            <div className="tabla-equipos">
              <table>
                <thead>
                  <tr>
                    <th className="col-checkbox">
                      <input
                        type="checkbox"
                        checked={equiposFiltrados.length > 0 && equiposFiltrados.every(eq => eq.seleccionado)}
                        onChange={toggleTodos}
                        disabled={equiposFiltrados.length === 0}
                      />
                    </th>
                    <th>SERIAL</th>
                    <th>PLACA</th>
                    <th>DESCRIPCIÓN</th>
                    <th>UBICACIÓN</th>
                    <th>RESPONSABLE</th>
                    <th>FOTO</th>
                    <th>ESTADO</th>
                  </tr>
                </thead>
                <tbody>
                  {equiposFiltrados.map((equipo) => {
                    const imagenValida = tieneImagenValida(equipo.foto_url);
                    
                    return (
                      <tr 
                        key={equipo.id} 
                        className={`fila-seleccionable ${
                          equipo.seleccionado ? 'fila-seleccionada' : ''
                        } ${
                          (!equipo.nombre_responsable || equipo.nombre_responsable === 'PENDIENTE RESPONSABLE') ? 'fila-pendiente' : ''
                        }`}
                        onClick={(e) => handleFilaClick(equipo.id, e)}
                      >
                        <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={equipo.seleccionado}
                            onChange={() => toggleEquipo(equipo.id)}
                          />
                        </td>
                        <td className="serial-destacado">{equipo.serie || 'N/A'}</td>
                        <td>{equipo.placa || 'N/A'}</td>
                        <td>
                          <strong>{equipo.marca} {equipo.modelo}</strong>
                          <br />
                          <small>{equipo.tipo_equipo}</small>
                        </td>
                        <td className={(!equipo.ubicacion_general && !equipo.ubicacion) ? 'ubicacion-pendiente' : ''}>
                          {equipo.ubicacion_general || equipo.ubicacion || 'SIN UBICACION'}
                        </td>
                        <td className={(!equipo.nombre_responsable || equipo.nombre_responsable === 'PENDIENTE RESPONSABLE') ? 'responsable-pendiente' : ''}>
                          {equipo.nombre_responsable || 'PENDIENTE RESPONSABLE'}
                        </td>
                        <td className="columna-foto">
                          {imagenValida ? (
                            <span className="foto-existe" title={equipo.foto_url}>
                              ✅ Con foto
                            </span>
                          ) : (
                            <span className="foto-falta" title={equipo.foto_url || 'No tiene imagen'}>
                              ❌ Sin foto
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={`badge-estado ${equipo.estado?.toLowerCase() || 'activo'}`}>
                            {equipo.estado || 'ACTIVO'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {equiposFiltrados.length === 0 && (
                    <tr>
                      <td colSpan="8" className="no-resultados">
                        {busqueda ? 'No se encontraron equipos con esa búsqueda' : 'No hay equipos disponibles'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancelar" onClick={onClose}>
            Cancelar
          </button>
          <button 
            className="btn-confirmar" 
            onClick={handleConfirmar}
            disabled={equiposSeleccionados.filter(eq => eq.seleccionado).length === 0}
          >
            Continuar ({equiposSeleccionados.filter(eq => eq.seleccionado).length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalSeleccionEquipos;