import { useState, useEffect, useCallback } from 'react'
import Grid from './components/Grid'
import Controls from './components/Controls'
import './index.css'

const levelConfigs = {
  Easy: { rows: 4, cols: 4, minLen: 3, maxLen: 4, time: 60 },
  Medium: { rows: 5, cols: 5, minLen: 4, maxLen: 5, time: 120 },
  Hard: { rows: 6, cols: 6, minLen: 5, maxLen: 7, time: 180 }
};

const insertWordInGrid = (rows, cols, targetWord) => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const grid = Array(rows).fill("").map(() => Array(cols).fill(""));
  const word = targetWord.toUpperCase();

  let r = Math.floor(Math.random() * rows);
  let c = Math.floor(Math.random() * cols);
  grid[r][c] = word[0];
  
  const visited = new Set([`${r},${c}`]);
  const directions = [[-1,0], [1,0], [0,-1], [0,1]];
  
  let currentR = r, currentC = c;
  
  for (let i = 1; i < word.length; i++) {
    const dirs = [...directions].sort(() => Math.random() - 0.5);
    let placed = false;
    for (const [dr, dc] of dirs) {
      const nr = currentR + dr, nc = currentC + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(`${nr},${nc}`)) {
        grid[nr][nc] = word[i];
        visited.add(`${nr},${nc}`);
        currentR = nr;
        currentC = nc;
        placed = true;
        break;
      }
    }
  }
  
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (!grid[i][j]) {
        grid[i][j] = letters.charAt(Math.floor(Math.random() * letters.length));
      }
    }
  }
  return grid;
};

function App() {
  const [level, setLevel] = useState('Medium');
  const [grid, setGrid] = useState([]);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [verifiedPath, setVerifiedPath] = useState([]);
  const [foundWords, setFoundWords] = useState([]); // Track found words
  const [isDragging, setIsDragging] = useState(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("loading"); // 'loading', 'checking', 'correct', 'incorrect', 'timeout', 'duplicate', 'too-short'
  const [timeLeft, setTimeLeft] = useState(120);

  const fetchAndGenerateGrid = useCallback(async (currentLevel = level) => {
    setStatus("loading");
    const config = levelConfigs[currentLevel];
    try {
      const res = await fetch(`http://localhost:3001/random-word?min=${config.minLen}&max=${config.maxLen}`);
      const data = await res.json();
      const newGrid = insertWordInGrid(config.rows, config.cols, data.word);
      setGrid(newGrid);
      setTimeLeft(config.time);
      setStatus("");
    } catch {
      // Testing fixed grid fallback
      const fixedGrid = [
        ['C','A','T','X','Y'],
        ['O','C','E','A','N'],
        ['D','O','G','Z','W'],
        ['S','U','N','A','B'],
        ['S','T','A','R','S']
      ];
      setGrid(fixedGrid);
      setTimeLeft(120);
      setStatus("");
    }
  }, [level]);

  useEffect(() => {
    fetchAndGenerateGrid(level);
  }, [level, fetchAndGenerateGrid]);

  useEffect(() => {
    if (status === "loading" || status === "timeout") return;
    if (timeLeft <= 0) {
      setStatus("timeout");
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, status]);

  const handleLevelChange = (newLevel) => {
    setLevel(newLevel);
    setScore(0);
    setFoundWords([]);
    setSelectedNodes([]);
    setVerifiedPath([]);
  };

  const handleReset = () => {
    setScore(0);
    setFoundWords([]);
    setSelectedNodes([]);
    setVerifiedPath([]);
    fetchAndGenerateGrid();
  };

  const currentWord = selectedNodes.map(n => n.char).join("");

  const handleCellDown = (r, c) => {
    if (status === "checking" || status === "timeout") return;
    setIsDragging(true);
    setSelectedNodes([{r, c, char: grid[r][c]}]);
    setVerifiedPath([]);
    setStatus("");
  };

  const handleCellEnter = (r, c) => {
    if (!isDragging || status === "checking" || status === "timeout") return;
    if (selectedNodes.some(n => n.r === r && n.c === c)) return;
    
    const lastNode = selectedNodes[selectedNodes.length - 1];
    const dr = Math.abs(lastNode.r - r);
    const dc = Math.abs(lastNode.c - c);
    
    // allow only purely horizontal or vertical adjacent
    if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
      setSelectedNodes([...selectedNodes, {r, c, char: grid[r][c]}]);
    }
  };

  const handleCellUp = () => setIsDragging(false);

  useEffect(() => {
    const handleMouseUpGlobal = () => setIsDragging(false);
    window.addEventListener("mouseup", handleMouseUpGlobal);
    return () => window.removeEventListener("mouseup", handleMouseUpGlobal);
  }, []);

  const handleCheckWord = async () => {
    if (!currentWord || status === "timeout" || status === "checking") return;
    
    setStatus("checking");
    setVerifiedPath([]);

    if (foundWords.includes(currentWord)) {
      setStatus("duplicate");
      setTimeout(() => {
        setSelectedNodes([]);
        setStatus("");
      }, 1200);
      return; 
    }

    try {
      const targetWord = currentWord.toUpperCase();
      const response = await fetch('http://localhost:3001/check-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grid, word: targetWord })
      });
      const data = await response.json();
      
      if (data.found && data.path && data.path.length > 0) {
        setStatus("correct");
        setVerifiedPath(data.path);
        setFoundWords(prev => [...prev, currentWord]);
        setScore(s => s + (currentWord.length * 10)); // Reward correct word
        setTimeout(() => {
          setSelectedNodes([]);
          setVerifiedPath([]);
          fetchAndGenerateGrid();
        }, 1200);
      } else {
        if (data.type === 'TOO_SHORT') setStatus("too-short");
        else setStatus("incorrect");
        
        setScore(s => Math.max(0, s - 5)); // Penalty incorrect word
        setTimeout(() => {
          setSelectedNodes([]);
          setStatus("");
        }, 1200);
      }
    } catch {
      setStatus("error");
    }
  };

  let statusText = "Trace letters to encode sequence";
  if (status === "loading") statusText = "Generating Matrix...";
  if (status === "checking") statusText = "Verifying sequence...";
  if (status === "correct") statusText = `Word Found! +${currentWord.length * 10}`;
  if (status === "incorrect") statusText = "Invalid Word. -5";
  if (status === "too-short") statusText = "Word Too Short. -5";
  if (status === "duplicate") statusText = "Word Already Found";
  if (status === "timeout") statusText = "TIME'S UP! Game Over.";

  return (
    <div className="app-container">
      {/* Background Particles container */}
      <div className="particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div className="particle" key={i} />
        ))}
      </div>

      <h1>Word Puzzle Matrix</h1>
      <Controls 
        word={currentWord}
        score={score}
        level={level}
        timeLeft={timeLeft}
        onLevelChange={handleLevelChange}
        onCheck={handleCheckWord}
        onReset={handleReset}
        isChecking={status === "checking" || status === "loading"}
        isDisabled={status === "timeout"}
      />
      
      <div className={`result-status ${status === "correct" ? "status-found" : status === "incorrect" || status === "too-short" ? "status-error" : status === "duplicate" ? "status-duplicate" : status === "checking" ? "status-searching" : ""}`}>
        {statusText}
      </div>

      <Grid 
        grid={grid} 
        selectedNodes={selectedNodes}
        verifiedPath={verifiedPath}
        onCellDown={handleCellDown}
        onCellEnter={handleCellEnter}
        onCellUp={handleCellUp}
      />
    </div>
  )
}

export default App
