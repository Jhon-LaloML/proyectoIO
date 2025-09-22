

document.addEventListener('DOMContentLoaded', function() {

  let restrictionCount = 0;
  
  addRestriction(2, 3, 120, "<=");
  addRestriction(1, 4, 100, "<=");
  solveLinearProgram();
  //drawEmptyGraph();
  /*function drawEmptyGraph() {
  const canvas = document.getElementById('graph-canvas');
  const ctx = canvas.getContext('2d');

  // Configurar tamaño del canvas
  const container = canvas.parentElement;
  canvas.width = container.clientWidth;
  canvas.height = 400;

  const padding = 40;
  const width = canvas.width - 2 * padding;
  const height = canvas.height - 2 * padding;

  // Determinar rango
  const maxX = 10;
  const maxY = 10;

  const xToCanvas = (x) => padding + (x / maxX) * width;
  const yToCanvas = (y) => canvas.height - padding - (y / maxY) * height;

  // Limpiar canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dibujar ejes
  ctx.beginPath();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1;

  // Eje X
  ctx.moveTo(padding, canvas.height - padding);
  ctx.lineTo(canvas.width - padding, canvas.height - padding);

  // Eje Y
  ctx.moveTo(padding, canvas.height - padding);
  ctx.lineTo(padding, padding);

  ctx.stroke();

  // Graduaciones eje X
  ctx.font = '12px Arial';
  ctx.fillStyle = '#333';
  ctx.textAlign = 'center';
  const xStep = 1;
  for (let x = 0; x <= maxX; x += xStep) {
    const canvasX = xToCanvas(x);
    ctx.beginPath();
    ctx.moveTo(canvasX, canvas.height - padding - 5);
    ctx.lineTo(canvasX, canvas.height - padding + 5);
    ctx.stroke();
    ctx.fillText(x, canvasX, canvas.height - padding + 20);
  }

  // Graduaciones eje Y
  const yStep = 1;
  for (let y = 0; y <= maxY; y += yStep) {
    const canvasY = yToCanvas(y);
    ctx.beginPath();
    ctx.moveTo(padding - 5, canvasY);
    ctx.lineTo(padding + 5, canvasY);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(y, padding - 10, canvasY + 5);
  }

  // Etiquetas de los ejes
  ctx.font = '14px Arial';
  ctx.fillText('x₁', canvas.width - padding + 15, canvas.height - padding + 5);
  ctx.save();
  ctx.translate(padding - 25, padding - 15);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('x₂', 0, 0);
  ctx.restore();
  }*/

  document.getElementById('adicionar-restriccion').addEventListener('click', function() {
    addRestriction(1, 1, 10, "<=");
  });
  
  document.getElementById('eliminar-restriccion').addEventListener('click', function() {
    document.getElementById('restrictions-container').innerHTML = '';
    restrictionCount = 0;
  });
  
  document.getElementById('solve-button').addEventListener('click', solveLinearProgram);
  
  function addRestriction(coefX1 = 0, coefX2 = 0, rhs = 0, sign = "<=") {
    restrictionCount++;
    const restrictionsContainer = document.getElementById('restrictions-container');
    
    const restrictionRow = document.createElement('div');
    restrictionRow.className = 'restriction-row';
    restrictionRow.dataset.id = restrictionCount;
    
    restrictionRow.innerHTML = `
      <input type="number" class="coefficient-input p-2 border rounded" value="${coefX1}" placeholder="0">
      <span class="text-gray-700 ">x₁+ </span>
      <input type="number" class="coefficient-input p-2 border rounded" value="${coefX2}" placeholder="0">
      <span class="text-gray-700">x₂</span>
      <select class="p-2 border rounded">
        <option value="<=" ${sign === "<=" ? "selected" : ""}>≤</option>
        <option value="=" ${sign === "=" ? "selected" : ""}>=</option>
        <option value=">=" ${sign === ">=" ? "selected" : ""}>≥</option>
      </select>
      <input type="number" class="coefficient-input p-2 border rounded" value="${rhs}" placeholder="0">
      <button class="delete-restriction bg-red-500 hover:bg-red-600 text-white p-2 rounded">
        <i class="fas fa-times"></i>
      </button>
    `;
    
    restrictionsContainer.appendChild(restrictionRow);
    
    restrictionRow.querySelector('.delete-restriction').addEventListener('click', function() {
      restrictionsContainer.removeChild(restrictionRow);
    });
  }
  
  function solveLinearProgram() {
    
    const isMaximize = document.getElementById('objective').value === 'max';
    const coefX1 = parseFloat(document.getElementById('coef-x1').value) || 0;
    const coefX2 = parseFloat(document.getElementById('coef-x2').value) || 0;
    
    
    const restrictions = [];
    document.querySelectorAll('.restriction-row').forEach(row => {
      const inputs = row.querySelectorAll('input');
      const select = row.querySelector('select');
      
      restrictions.push({
        coefX1: parseFloat(inputs[0].value) || 0,
        coefX2: parseFloat(inputs[1].value) || 0,
        sign: select.value,
        rhs: parseFloat(inputs[2].value) || 0
      });
    });
    
    
    if (restrictions.length < 2) {
      alert('Debe añadir al menos 2 restricciones para resolver el problema.');
      return;
    }
    
    
    const intersections = calculateIntersections(restrictions);
    
    
    intersections.push({ x: 0, y: 0 });
    
    
    const feasiblePoints = findFeasiblePoints(intersections, restrictions);
    
    
    const evaluatedPoints = evaluateObjectiveFunction(feasiblePoints, coefX1, coefX2, isMaximize);
    
    
    updateResultsTable(evaluatedPoints);
    
    
    drawGraphCanvas(restrictions, evaluatedPoints, isMaximize);
    
    
    showOptimalSolution(evaluatedPoints, isMaximize);
        
    
    if (feasiblePoints.length === 0) {
      document.getElementById('results-body').innerHTML = '';
      document.getElementById('results-table-container').style.display = 'none';
      document.getElementById('optimal-text').textContent = 
        "El problema no tiene solución factible.";
      document.getElementById('optimal-solution').classList.remove('hidden');
      return; 
    }
  }
  
  
  function calculateIntersections(restrictions) {
    const intersections = [];
    
    
    restrictions.forEach(r => {
      // x1 = 0 (eje x2)
      if (r.coefX2 !== 0) {
        const x2 = r.rhs / r.coefX2;
        if (x2 >= 0) {
          intersections.push({ x: 0, y: x2 });
        }
      }
      
      // x2 = 0 (eje x1)
      if (r.coefX1 !== 0) {
        const x1 = r.rhs / r.coefX1;
        if (x1 >= 0) {
          intersections.push({ x: x1, y: 0 });
        }
      }
    });
    
    
    for (let i = 0; i < restrictions.length; i++) {
      for (let j = i + 1; j < restrictions.length; j++) {
        const r1 = restrictions[i];
        const r2 = restrictions[j];
        
        
        const det = r1.coefX1 * r2.coefX2 - r1.coefX2 * r2.coefX1;
        
        
        if (det !== 0) {
          const x = (r1.rhs * r2.coefX2 - r2.rhs * r1.coefX2) / det;
          const y = (r2.rhs * r1.coefX1 - r1.rhs * r2.coefX1) / det;
          
          
          if (x >= 0 && y >= 0) {
            
            const exists = intersections.some(p => 
              Math.abs(p.x - x) < 1e-10 && Math.abs(p.y - y) < 1e-10
            );
            
            if (!exists) {
              intersections.push({ x, y });
            }
          }
        }
      }
    }
    
    return intersections;
  }

  
  //FUNCION 1
  function findFeasiblePoints(points, restrictions) {
    return points.filter(point => {
      return restrictions.every(r => {
        const leftSide = r.coefX1 * point.x + r.coefX2 * point.y;
        switch (r.sign) {
          case "<=": return leftSide <= r.rhs + 1e-10;
          case "=": return Math.abs(leftSide - r.rhs) < 1e-10;
          case ">=": return leftSide >= r.rhs - 1e-10;
        }
      });
    });
  }
  //FUNCION 2
  /*function findFeasiblePoints(points, restrictions) {
    return points.filter(point => {
      return restrictions.every(r => {
        const leftSide = r.coefX1 * point.x + r.coefX2 * point.y;
        switch (r.sign) {
          case "<=": return leftSide <= r.rhs + 1e-10;
          case "=": return Math.abs(leftSide - r.rhs) < 1e-10;
          case ">=": return leftSide >= r.rhs - 1e-10;
        }
      });
    });
  }*/
  //FUNCION 3
 /*function findFeasiblePoints(points, restrictions) {
  return points.filter(point => {
    // Ignorar (0,0) en la tabla y evaluación
    if (point.x === 0 && point.y === 0) return false;

    return restrictions.every(r => {
      const leftSide = r.coefX1 * point.x + r.coefX2 * point.y;
      switch (r.sign) {
        case "<=": return leftSide <= r.rhs + 1e-10;
        case "=": return Math.abs(leftSide - r.rhs) < 1e-10;
        case ">=": return leftSide >= r.rhs - 1e-10;
      }
    });
  });
 }
*/
  
  
  //FUNCION 1
  function evaluateObjectiveFunction(points, coefX1, coefX2, isMaximize) {
    return points.map((point, index) => {
      const zValue = coefX1 * point.x + coefX2 * point.y;
      return {
        index: index + 1,
        x: point.x,
        y: point.y,
        z: zValue
      };
    }).sort((a, b) => isMaximize ? b.z - a.z : a.z - b.z);
  }
  //FUNCION 2
  /*function evaluateObjectiveFunction(points, coefX1, coefX2, isMaximize) {
    
    const filteredPoints = points.filter(p => !(p.x === 0 && p.y === 0));

    return filteredPoints.map((point, index) => {
      const zValue = coefX1 * point.x + coefX2 * point.y;
      return {
        index: index + 1,
        x: point.x,
        y: point.y,
        z: zValue
      };
    }).sort((a, b) => isMaximize ? b.z - a.z : a.z - b.z);
  }*/

  
  
  function updateResultsTable(points) {
    const tableBody = document.getElementById('results-body');
    tableBody.innerHTML = '';
    
    points.forEach((point, index) => {
      const row = document.createElement('tr');
      if (index === 0) {
        row.className = 'optimal-row';
      }
      
      row.innerHTML = `
        <td>P${point.index}</td>
        <td>${point.x.toFixed(2)}</td>
        <td>${point.y.toFixed(2)}</td>
        <td>${point.z.toFixed(2)}</td>
      `;
      
      tableBody.appendChild(row);
    });
    
    
    document.getElementById('results-table-container').style.display = 'block';
  }
  
  
  
  function drawGraphCanvas(restrictions, points, isMaximize) {
    const canvas = document.getElementById('graph-canvas');
    const ctx = canvas.getContext('2d');
    
    // Configurar el canvas para ser responsive
    canvas.style.width = '100%';
    canvas.style.height = '400px';
    
    // Asegurar que el canvas tenga el tamaño correcto
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = 400;
    
    // Determinar el rango del gráfico basado en los puntos factibles
    let maxX = 10, maxY = 10;
    
    if (points.length > 0) {
      maxX = Math.max(10, ...points.map(p => p.x)) * 1.2;
      maxY = Math.max(10, ...points.map(p => p.y)) * 1.2;
    }
    
    // Definir márgenes y área útil
    const padding = 40;
    const width = canvas.width - 2 * padding;
    const height = canvas.height - 2 * padding;
    
    // Funciones de conversión de coordenadas
    const xToCanvas = (x) => padding + (x / maxX) * width;
    const yToCanvas = (y) => canvas.height - padding - (y / maxY) * height;
    
    // Limpiar el canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar los ejes
    ctx.beginPath();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    
    // Eje X
    ctx.moveTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    
    // Eje Y
    ctx.moveTo(padding, canvas.height - padding);
    ctx.lineTo(padding, padding);
    
    ctx.stroke();
    
    // Dibujar marcas de graduación y etiquetas
    ctx.font = '12px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    
    // Graduaciones eje X
    const xStep = Math.ceil(maxX / 10);
    for (let x = 0; x <= maxX; x += xStep) {
      const canvasX = xToCanvas(x);
      
      // Línea de marca
      ctx.beginPath();
      ctx.moveTo(canvasX, canvas.height - padding - 5);
      ctx.lineTo(canvasX, canvas.height - padding + 5);
      ctx.stroke();
      
      // Etiqueta
      ctx.fillText(x, canvasX, canvas.height - padding + 20);
    }
    
    // Graduaciones eje Y
    const yStep = Math.ceil(maxY / 10);
    for (let y = 0; y <= maxY; y += yStep) {
      const canvasY = yToCanvas(y);
      
      // Línea de marca
      ctx.beginPath();
      ctx.moveTo(padding - 5, canvasY);
      ctx.lineTo(padding + 5, canvasY);
      ctx.stroke();
      
      // Etiqueta
      ctx.textAlign = 'right';
      ctx.fillText(y, padding - 10, canvasY + 5);
    }
    
    // Etiquetas de los ejes
    ctx.font = '14px Arial';
    ctx.fillText('x₁', canvas.width - padding + 15, canvas.height - padding + 5);
    ctx.save();
    ctx.translate(padding - 25, padding - 15);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('x₂', 0, 0);
    ctx.restore();
    
    // Color para cada restricción
    const colors = [
      'rgba(255, 99, 132, 1)',
      'rgba(54, 162, 235, 1)',
      'rgba(255, 206, 86, 1)',
      'rgba(75, 192, 192, 1)',
      'rgba(153, 102, 255, 1)',
      'rgba(255, 159, 64, 1)',
      'rgba(199, 199, 199, 1)'
    ];
    
    // Dibujar las líneas de restricciones
    restrictions.forEach((r, index) => {
      const color = colors[index % colors.length];
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      
      // Calcular puntos para dibujar la línea
      let x1, y1, x2, y2;
      
      // Si la línea es vertical (coefX2 = 0)
      if (r.coefX2 === 0 && r.coefX1 !== 0) {
        const x = r.rhs / r.coefX1;
        ctx.moveTo(xToCanvas(x), yToCanvas(0));
        ctx.lineTo(xToCanvas(x), yToCanvas(maxY));
      } 
      // Si la línea es horizontal (coefX1 = 0)
      else if (r.coefX1 === 0 && r.coefX2 !== 0) {
        const y = r.rhs / r.coefX2;
        ctx.moveTo(xToCanvas(0), yToCanvas(y));
        ctx.lineTo(xToCanvas(maxX), yToCanvas(y));
      } 
      // Para casos generales
      else if (r.coefX1 !== 0 && r.coefX2 !== 0) {
        // Punto de corte con eje Y (x=0)
        const y1 = r.rhs / r.coefX2;
        // Punto de corte con eje X (y=0)
        const x1 = r.rhs / r.coefX1;
        
        // Dibujar la línea extendiéndola a los límites del gráfico
        if (y1 >= 0 && y1 <= maxY) {
          ctx.moveTo(xToCanvas(0), yToCanvas(y1));
        } else if (y1 < 0) {
          // Si corta con eje X negativo, ajustar punto inicial
          const x = -y1 * r.coefX2 / r.coefX1;
          ctx.moveTo(xToCanvas(x), yToCanvas(0));
        } else {
          // Si y1 > maxY, ajustar punto inicial
          const x = (r.rhs - r.coefX2 * maxY) / r.coefX1;
          ctx.moveTo(xToCanvas(x), yToCanvas(maxY));
        }
        
        if (x1 >= 0 && x1 <= maxX) {
          ctx.lineTo(xToCanvas(x1), yToCanvas(0));
        } else if (x1 < 0) {
          // Si corta con eje Y negativo, ajustar punto final
          const y = -x1 * r.coefX1 / r.coefX2;
          ctx.lineTo(xToCanvas(0), yToCanvas(y));
        } else {
          // Si x1 > maxX, ajustar punto final
          const y = (r.rhs - r.coefX1 * maxX) / r.coefX2;
          ctx.lineTo(xToCanvas(maxX), yToCanvas(y));
        }
      }
      
      ctx.stroke();
      
      // Etiqueta de restricción
      if (r.coefX1 !== 0 && r.coefX2 !== 0) {
        const midX = (0 + (r.rhs / r.coefX1)) / 2;
        const midY = (r.rhs / r.coefX2 + 0) / 2;
        if (midX >= 0 && midX <= maxX && midY >= 0 && midY <= maxY) {
          ctx.fillStyle = color;
          ctx.fillText(`R${index + 1}`, xToCanvas(midX), yToCanvas(midY) - 10);
        }
      }
    });
    
    // Determinar y sombrear la región factible
    // Si hay puntos factibles, crear un polígono y rellenarlo
    if (points.length >= 3) {
      // Ordenar los puntos en sentido horario alrededor del centroide
      const centroid = {
        x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
        y: points.reduce((sum, p) => sum + p.y, 0) / points.length
      };
      
      const sortedPoints = [...points].sort((a, b) => {
        const angleA = Math.atan2(a.y - centroid.y, a.x - centroid.x);
        const angleB = Math.atan2(b.y - centroid.y, b.x - centroid.x);
        return angleA - angleB;
      });
      
      // Dibujar el polígono de la región factible
      ctx.beginPath();
      ctx.moveTo(xToCanvas(sortedPoints[0].x), yToCanvas(sortedPoints[0].y));
      
      for (let i = 1; i < sortedPoints.length; i++) {
        ctx.lineTo(xToCanvas(sortedPoints[i].x), yToCanvas(sortedPoints[i].y));
      }
      
      ctx.closePath();
      ctx.fillStyle = 'rgba(173, 216, 230, 0.3)';
      ctx.fill();
    }
    
    // Dibujar los puntos factibles
    points.forEach((point, index) => {
      const x = xToCanvas(point.x);
      const y = yToCanvas(point.y);
      
      // Dibujar círculo
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = index === 0 ? 'red' : 'green';
      ctx.fill();
      
      // Etiquetar el punto
      ctx.fillStyle = '#333';
      ctx.textAlign = 'left';
      ctx.fillText(`P${point.index}${index === 0 ? '*' : ''}`, x + 8, y - 8);
    });
    
    // Destacar el punto óptimo con un halo
    if (points.length > 0) {
      const optimalPoint = points[0];
      const x = xToCanvas(optimalPoint.x);
      const y = yToCanvas(optimalPoint.y);
      
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  
 /*
 function drawGraphCanvas(restrictions, points, isMaximize) {
    const canvas = document.getElementById('graph-canvas');
    const ctx = canvas.getContext('2d');

    // Configurar el canvas
    canvas.style.width = '100%';
    canvas.style.height = '400px';
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = 400;

    // Definir rango del gráfico (incluir 0,0 siempre)
    let maxX = 10, maxY = 10;
    if (points.length > 0) {
        maxX = Math.max(10, ...points.map(p => p.x)) * 1.2;
        maxY = Math.max(10, ...points.map(p => p.y)) * 1.2;
    }
    const minX = 0;
    const minY = 0;

    const padding = 40;
    const width = canvas.width - 2 * padding;
    const height = canvas.height - 2 * padding;

    const xToCanvas = x => padding + ((x - minX) / (maxX - minX)) * width;
    const yToCanvas = y => canvas.height - padding - ((y - minY) / (maxY - minY)) * height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar ejes
    ctx.beginPath();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    // Eje X
    ctx.moveTo(xToCanvas(minX), yToCanvas(minY));
    ctx.lineTo(xToCanvas(maxX), yToCanvas(minY));
    // Eje Y
    ctx.moveTo(xToCanvas(minX), yToCanvas(minY));
    ctx.lineTo(xToCanvas(minX), yToCanvas(maxY));
    ctx.stroke();

    // Graduaciones eje X
    ctx.font = '12px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    const xStep = Math.ceil(maxX / 10);
    for (let x = minX; x <= maxX; x += xStep) {
        const canvasX = xToCanvas(x);
        ctx.beginPath();
        ctx.moveTo(canvasX, yToCanvas(minY) - 5);
        ctx.lineTo(canvasX, yToCanvas(minY) + 5);
        ctx.stroke();
        ctx.fillText(x, canvasX, yToCanvas(minY) + 20);
    }

    // Graduaciones eje Y
    const yStep = Math.ceil(maxY / 10);
    for (let y = minY; y <= maxY; y += yStep) {
        const canvasY = yToCanvas(y);
        ctx.beginPath();
        ctx.moveTo(xToCanvas(minX) - 5, canvasY);
        ctx.lineTo(xToCanvas(minX) + 5, canvasY);
        ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillText(y, xToCanvas(minX) - 10, canvasY + 5);
    }

    // Etiquetas de los ejes
    ctx.font = '14px Arial';
    ctx.fillText('x₁', xToCanvas(maxX) + 15, yToCanvas(minY) + 5);
    ctx.save();
    ctx.translate(xToCanvas(minX) - 25, yToCanvas(maxY) - 15);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('x₂', 0, 0);
    ctx.restore();

    // Colores para restricciones
    const colors = [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 159, 64, 1)',
        'rgba(199, 199, 199, 1)'
    ];

    // Dibujar restricciones
    restrictions.forEach((r, index) => {
        const color = colors[index % colors.length];
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        if (r.coefX2 === 0 && r.coefX1 !== 0) {
            const x = r.rhs / r.coefX1;
            ctx.moveTo(xToCanvas(x), yToCanvas(minY));
            ctx.lineTo(xToCanvas(x), yToCanvas(maxY));
        } else if (r.coefX1 === 0 && r.coefX2 !== 0) {
            const y = r.rhs / r.coefX2;
            ctx.moveTo(xToCanvas(minX), yToCanvas(y));
            ctx.lineTo(xToCanvas(maxX), yToCanvas(y));
        } else if (r.coefX1 !== 0 && r.coefX2 !== 0) {
            const y0 = r.rhs / r.coefX2;
            const x0 = r.rhs / r.coefX1;
            ctx.moveTo(xToCanvas(minX), yToCanvas((r.rhs - r.coefX1 * minX) / r.coefX2));
            ctx.lineTo(xToCanvas(maxX), yToCanvas((r.rhs - r.coefX1 * maxX) / r.coefX2));
        }

        ctx.stroke();
    });

    // Dibujar puntos factibles (ignorar 0,0)
    const filteredPoints = points.filter(p => !(p.x === 0 && p.y === 0));

    filteredPoints.forEach((point, index) => {
        const x = xToCanvas(point.x);
        const y = yToCanvas(point.y);

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = index === 0 ? 'red' : 'green';
        ctx.fill();

        ctx.fillStyle = '#333';
        ctx.textAlign = 'left';
        ctx.fillText(`P${point.index}${index === 0 ? '*' : ''}`, x + 8, y - 8);
    });

    // Halo del óptimo
    if (filteredPoints.length > 0) {
        const optimalPoint = filteredPoints[0];
        const x = xToCanvas(optimalPoint.x);
        const y = yToCanvas(optimalPoint.y);

        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'red';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
 }
 */
  
  function showOptimalSolution(points, isMaximize) {
    if (points.length === 0) {
      document.getElementById('optimal-solution').classList.add('hidden');
      return;
    }
    
    const optimalPoint = points[0];
    const objective = isMaximize ? "máximo" : "mínimo";
    
    const optimalText = `
      Valor ${objective} encontrado: Z = ${optimalPoint.z.toFixed(2)} 
      en el punto (x₁, x₂) = (${optimalPoint.x.toFixed(2)}, ${optimalPoint.y.toFixed(2)})
    `;
    
    document.getElementById('optimal-text').textContent = optimalText;
    document.getElementById('optimal-solution').classList.remove('hidden');
  }
  
});



