function searchWord(grid, word) {
  if (!grid || grid.length === 0 || !grid[0] || !word) {
    return { found: false, path: [] };
  }

  const rows = grid.length;
  const cols = grid[0].length;
  const target = word.toUpperCase();
  
  // Directions: Up, Down, Left, Right
  const directions = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 }
  ];

  function dfs(r, c, index, currentPath, visited) {
    if (index === target.length) {
      return true;
    }
    
    if (
      r < 0 || c < 0 || 
      r >= rows || c >= cols || 
      visited[r][c] || 
      (!grid[r][c] || grid[r][c].toUpperCase() !== target[index])
    ) {
      return false;
    }
    
    // Mark current cell as visited and push to the path
    visited[r][c] = true;
    currentPath.push({ r, c, char: grid[r][c] });

    // Explore neighbors
    for (const dir of directions) {
      if (dfs(r + dir.r, c + dir.c, index + 1, currentPath, visited)) {
        return true;
      }
    }

    // Backtrack if we did not find a valid path starting from here
    visited[r][c] = false;
    currentPath.pop();

    return false;
  }

  console.log(`[DFS] Searching for word: ${target}`);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (grid[i][j] && grid[i][j].toUpperCase() === target[0]) {
        console.log(`[DFS] Starting check at position: (${i}, ${j}) for letter ${target[0]}`);
        const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
        const currentPath = [];
        
        if (dfs(i, j, 0, currentPath, visited)) {
          console.log(`[DFS] Found match starting at (${i}, ${j})!`);
          return { found: true, path: currentPath };
        }
      }
    }
  }

  console.log(`[DFS] Word ${target} not found in grid.`);
  return { found: false, path: [] };
}

module.exports = { searchWord };

