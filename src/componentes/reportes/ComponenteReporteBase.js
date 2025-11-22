import React from 'react';
import { Card, Button, Table, Alert, Spinner } from 'react-bootstrap';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';

const ComponenteReporteBase = ({
  titulo,
  descripcion,
  children,
  datos,
  columnas,
  cargando,
  onExportar,
  mostrarTotal = false,
  total = 0,
  cantidad = 0
}) => {
  const exportarExcel = () => {
    if (onExportar) {
      onExportar();
      return;
    }

    if (datos.length === 0) {
      Swal.fire('Info', 'No hay datos para exportar', 'info');
      return;
    }

    // Preparar datos para Excel
    const datosExcel = datos.map(item => {
      const fila = {};
      columnas.forEach(col => {
        fila[col.header] = item[col.key];
      });
      return fila;
    });

    // Crear libro de trabajo y hoja de cálculo
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datosExcel);
    
    // Ajustar ancho de columnas
    const columnWidths = columnas.map(col => ({ wch: col.width || 20 }));
    ws['!cols'] = columnWidths;

    // Agregar estilo a la cabecera
    const headerStyle = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4472C4" } }
    };
    
    // Aplicar estilo a las celdas de la cabecera
    if (ws['!ref']) {
      const range = XLSX.utils.decode_range(ws['!ref']);
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ c: C, r: 0 });
        if (!ws[cellAddress]) continue;
        ws[cellAddress].s = headerStyle;
      }
    }

    // Agregar la hoja al libro
    XLSX.utils.book_append_sheet(wb, ws, titulo);

    // Generar el archivo Excel y descargarlo
    const fechaHoy = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `${titulo.toLowerCase().replace(/\s/g, '_')}_${fechaHoy}.xlsx`);
  };

  return (
    <div>
      <div className="my-4">
        <h2>{titulo}</h2>
        <p className="text-muted">{descripcion}</p>
      </div>

      {/* Filtros personalizados */}
      {children}

      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Resultados del Reporte</h5>
          <Button 
            variant="outline-success" 
            onClick={exportarExcel}
            disabled={datos.length === 0}
          >
            📊 Exportar Excel
          </Button>
        </Card.Header>
        <Card.Body>
          {cargando ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2">Cargando datos...</p>
            </div>
          ) : datos.length > 0 ? (
            <>
              {mostrarTotal && (
                <Alert variant="info" className="mb-3">
                  <strong>Total: </strong> Q {total.toFixed(2)} | 
                  <strong> Cantidad: </strong> {cantidad} registros
                </Alert>
              )}
              
              <div className="table-responsive">
                <Table striped bordered hover size="sm">
                  <thead className="table-dark">
                    <tr>
                      {columnas.map((col, index) => (
                        <th key={index}>{col.header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {datos.map((fila, index) => (
                      <tr key={index}>
                        {columnas.map((col, colIndex) => (
                          <td key={colIndex}>
                            {col.formatter ? col.formatter(fila[col.key], fila) : fila[col.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </>
          ) : (
            <Alert variant="info" className="text-center">
              No se encontraron datos para los filtros seleccionados
            </Alert>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default ComponenteReporteBase;