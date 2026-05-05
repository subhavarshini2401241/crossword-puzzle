import React from 'react';

function Grid({ grid, selectedNodes, verifiedPath, onCellDown, onCellEnter, onCellUp }) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  const isSelected = (r, c) => selectedNodes.some(node => node.r === r && node.c === c);
  const isVerified = (r, c) => verifiedPath.some(node => node.r === r && node.c === c);
  const isStartNode = (r, c) => selectedNodes.length > 0 && selectedNodes[0].r === r && selectedNodes[0].c === c;

  // Constants mapping to CSS
  const cellSize = 50;
  const gap = 10;
  
  const getCenter = (r, c) => ({
    x: c * (cellSize + gap) + (cellSize / 2),
    y: r * (cellSize + gap) + (cellSize / 2)
  });

  const renderPath = (pathNodes, isVerifiedPath) => {
    if (pathNodes.length < 2) return null;
    
    const points = pathNodes.map(node => {
      const { x, y } = getCenter(node.r, node.c);
      return `${x},${y}`;
    }).join(' L ');
    
    return (
      <path 
        d={`M ${points}`} 
        fill="none" 
        stroke={isVerifiedPath ? "var(--neon-blue)" : "var(--neon-purple)"} 
        strokeWidth="6" 
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          filter: `drop-shadow(0 0 8px ${isVerifiedPath ? 'var(--neon-blue)' : 'var(--neon-purple)'})`,
          transition: 'all 0.3s ease',
          animation: 'path-draw 0.5s ease forwards'
        }}
      />
    );
  };

  return (
    <div 
      className="grid-container" 
      style={{ 
        gridTemplateColumns: `repeat(${cols}, 1fr)`, 
        userSelect: 'none',
        position: 'relative' // relative for SVG overlay
      }}
      onMouseUp={onCellUp}
      onMouseLeave={onCellUp}
    >
      <svg 
        style={{ 
          position: 'absolute', 
          top: '2rem', // Matches css padding
          left: '2rem', 
          width: 'calc(100% - 4rem)', 
          height: 'calc(100% - 4rem)',
          pointerEvents: 'none',
          zIndex: 5,
          overflow: 'visible'
        }}
      >
        {renderPath(selectedNodes, false)}
        {renderPath(verifiedPath, true)}
      </svg>

      {grid.map((row, r) => (
        row.map((cell, c) => {
          const selected = isSelected(r, c);
          const verified = isVerified(r, c);
          const startNode = isStartNode(r, c);
          
          let className = 'cell';
          if (verified) className += ' in-path';
          else if (selected) className += ' start-node selected-node'; 
          else if (startNode) className += ' start-node';

          // Stagger floating animation delay randomly for effect
          const floatDelay = `${(r * cols + c) * 0.1}s`;

          return (
            <div 
              key={`${r}-${c}`}
              className={className}
              onMouseDown={() => onCellDown(r, c)}
              onMouseEnter={() => onCellEnter(r, c)}
              style={{ cursor: 'pointer', animationDelay: floatDelay }}
            >
              {cell}
            </div>
          )
        })
      ))}
    </div>
  );
}

export default Grid;
