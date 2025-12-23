import React from 'react';
import { obtenerEstructura, normalizarCampoEquipo } from '../config/estructurasEquipos';
import './VistaInformacion.css';

const VistaInformacion = ({ equipo }) => {
  if (!equipo) return <div>No hay información del equipo</div>;

  // ✅ PRIMERO NORMALIZAR EL EQUIPO
  const equipoNormalizado = normalizarCampoEquipo(equipo);
  
  // ✅ LUEGO OBTENER LA ESTRUCTURA
  const estructura = obtenerEstructura(equipoNormalizado.tipo_equipo);
  
  console.log('🔍 VistaInformacion - Equipo normalizado:', equipoNormalizado);
  console.log('📋 VistaInformacion - Estructura cargada para:', estructura.nombre);

  const renderCampo = (campo) => {
    // ✅ EXCLUIR el campo de foto del renderizado normal
    if (campo.nombre === 'foto_url') {
      return null; // No renderizar el campo foto como texto
    }

    const valor = equipoNormalizado[campo.nombre];
    const estaVacio = !valor && valor !== 0 && valor !== false && valor !== '';
    
    const mostrarValor = valor === true ? 'SI' : 
                        valor === false ? 'NO' : 
                        valor || 'No especificado';

    return (
      <div key={campo.nombre} className={`campo-informacion ${estaVacio ? 'campo-vacio' : ''}`}>
        <span className="etiqueta">{campo.etiqueta}:</span>
        <span className={`valor ${estaVacio ? 'valor-vacio' : ''}`}>
          {mostrarValor}
        </span>
      </div>
    );
  };

  const renderSeccion = (seccion, index) => {
    // ✅ Filtrar campos para excluir foto_url y verificar si hay valores
    const camposFiltrados = seccion.campos.filter(campo => campo.nombre !== 'foto_url');
    
    const tieneValores = camposFiltrados.some(campo => {
      const valor = equipoNormalizado[campo.nombre];
      return valor || valor === 0 || valor === false || valor === '';
    });

    if (!tieneValores) return null;

    return (
      <div key={index} className="seccion-informacion">
        <h3 className="titulo-seccion">{seccion.titulo}</h3>
        <div className="campos-seccion">
          {camposFiltrados.map(renderCampo)}
        </div>
      </div>
    );
  };

  return (
    <div className="vista-informacion-completa">
      {/* HEADER MEJORADO - CON FOTO SOLO SI EXISTE */}
      <div className="header-informacion-mejorado">
        <div className="titulo-principal">
          <h1 className="titulo-superior">INFORMACIÓN DEL EQUIPO</h1>
          <h2 className="nombre-equipo">{estructura.nombre || equipoNormalizado.tipo_equipo || 'Equipo'}</h2>
        </div>
        
        {/* ✅ FOTO MEJORADA - SOLO SE MUESTRA SI EXISTE */}
        {equipoNormalizado.foto_url && (
          <div className="contenedor-foto-equipo">
            <img 
              src={equipoNormalizado.foto_url} 
              alt={`Foto del ${equipoNormalizado.tipo_equipo || 'equipo'}`}
              className="foto-equipo"
              onError={(e) => {
                e.target.style.display = 'none';
                const placeholder = e.target.nextSibling;
                if (placeholder) placeholder.style.display = 'block';
              }}
            />
            <div className="placeholder-foto" style={{display: 'none'}}>
              📷
            </div>
          </div>
        )}
      </div>

      {/* ✅ CONTENEDOR DE ESTADO MEJORADO */}
      {(equipoNormalizado.estado || equipoNormalizado.novedad) && (
        <div className="contenedor-estado-informacion">
          <div className="badge-estado-global">
            <span className="estado-texto">{equipoNormalizado.estado || equipoNormalizado.novedad}</span>
          </div>
        </div>
      )}

      {/* SECCIONES DINÁMICAS SEGÚN EL TIPO DE EQUIPO */}
      <div className="secciones-informacion-mejoradas">
        {estructura.secciones.map(renderSeccion)}
      </div>

      {/* INFORMACIÓN ADICIONAL DESTACADA - SOLO SI HAY DATOS */}
      {(equipoNormalizado.observaciones || equipoNormalizado.novedad) && (
        <div className="panel-informacion-adicional">
          <h3 className="titulo-panel">Información de Gestión</h3>
          
          <div className="grid-adicional">
            {/* Columna 1: Novedades y Observaciones */}
            <div className="columna-adicional">
              {equipoNormalizado.novedad && equipoNormalizado.novedad !== 'PENDIENTE' && (
                <div className="item-adicional">
                  <strong>Novedad:</strong>
                  <span className={`novedad-texto ${equipoNormalizado.novedad === 'PENDIENTE' ? 'novedad-pendiente' : ''}`}>
                    {equipoNormalizado.novedad}
                  </span>
                </div>
              )}
              
              {equipoNormalizado.observaciones && (
                <div className="item-adicional observaciones-completas">
                  <strong>Observaciones:</strong>
                  <span className="observaciones-texto">{equipoNormalizado.observaciones}</span>
                </div>
              )}
            </div>
            
            {/* Columna 2: Verificación y Estado */}
            <div className="columna-adicional">
              {equipoNormalizado.verificado_por_activos && (
                <div className="item-adicional">
                  <strong>Verificado por Activos:</strong>
                  <span className="verificado-texto">
                    {equipoNormalizado.verificado_por_activos === true ? 'SI' : equipoNormalizado.verificado_por_activos}
                  </span>
                </div>
              )}
              
              {(equipoNormalizado.fecha_verificacion || equipoNormalizado.ultima_actualizacion) && (
                <div className="item-adicional">
                  <strong>Última Actualización:</strong>
                  <span className="fecha-texto">
                    {equipoNormalizado.fecha_verificacion || equipoNormalizado.ultima_actualizacion}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INDICADOR DE CAMPOS VACÍOS - SOLO SI HAY CAMPOS VACÍOS VISIBLES */}
      <div className="leyenda-campos-vacios">
        <div className="indicador-vacio"></div>
        <span>Campos pendientes por completar</span>
      </div>
    </div>
  );
};

export default VistaInformacion;