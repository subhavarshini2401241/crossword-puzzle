import React from 'react';

function Controls({ word, score, level, timeLeft, onLevelChange, onCheck, onReset, isChecking, isDisabled }) {
  const formatTime = (s) => `${Math.floor(s/60)}:${s%60 < 10 ? '0' : ''}${s%60}`;

  return (
    <div className="controls" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', width: '100%' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select 
            value={level} 
            onChange={(e) => onLevelChange(e.target.value)}
            disabled={isChecking || isDisabled}
            style={{ padding: '0.4rem', background: 'transparent', color: 'var(--neon-blue)', border: '1px solid var(--neon-purple)', borderRadius: '4px' }}
          >
            <option value="Easy">Easy (4x4)</option>
            <option value="Medium">Medium (5x5)</option>
            <option value="Hard">Hard (6x6)</option>
          </select>
          <div style={{ fontSize: '1.2rem', color: 'var(--neon-blue)', letterSpacing: '1px' }}>
            TIME: <strong style={timeLeft <= 10 ? {color: 'red', animation: 'pulse 1s infinite'} : {color: '#fff'}}>{formatTime(timeLeft)}</strong>
          </div>
        </div>
        <div style={{ fontSize: '1.2rem', color: 'var(--neon-purple)', letterSpacing: '2px' }}>
          SCORE: <strong style={{ color: '#fff' }}>{score}</strong>
        </div>
      </div>

      <div className="input-group" style={{ alignItems: 'center', width: '100%' }}>
        <label>Selected Sequence</label>
        <div style={{ 
          background: 'rgba(0,0,0,0.5)', 
          border: '1px solid var(--neon-purple)', 
          boxShadow: word ? '0 0 10px rgba(188, 19, 254, 0.4)' : 'none',
          padding: '0.75rem 1rem', 
          borderRadius: '6px', 
          color: '#fff', 
          fontSize: '1.5rem', 
          letterSpacing: '5px',
          width: '100%', 
          textAlign: 'center',
          minHeight: '3.5rem',
          transition: 'box-shadow 0.3s ease'
        }}>
          {word || '-'}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
        <button 
          style={{ flex: 1, padding: '0.75rem', fontSize: '0.9rem' }} 
          onClick={onReset} 
          disabled={isChecking}
        >
          {isDisabled ? 'Play Again' : 'New Game'}
        </button>

        <button 
          style={{ flex: 2, padding: '0.75rem' }} 
          onClick={onCheck} 
          disabled={isChecking || !word || isDisabled}
        >
          {isChecking ? 'Verifying...' : 'Check Word'}
        </button>
      </div>

    </div>
  );
}

export default Controls;
