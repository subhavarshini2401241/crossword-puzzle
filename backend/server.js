const express = require('express');
const cors = require('cors');
const { searchWord } = require('./dfs');
const checkWord = require('check-word');

const app = express();
app.use(cors());
app.use(express.json());

const words = checkWord('en');

const puzzleWords = {
  3: ["CAT", "DOG", "SUN", "SKY", "SEA", "BOX", "CAR", "FOX", "ART"],
  4: ["BIRD", "MOON", "STAR", "FISH", "TREE", "FIRE", "BLUE", "CODE", "GAME", "WIND"],
  5: ["SPACE", "EARTH", "WATER", "LIGHT", "LASER", "GHOST", "MAGIC", "OCEAN", "TIGER", "BEAR"],
  6: ["PLANET", "GALAXY", "ROCKET", "SYSTEM", "MATRIX", "COSMIC", "KNIGHT", "PUZZLE", "SPIDER"],
  7: ["UNIVERSE", "GRAVITY", "STARS", "QUANTUM", "NEBULA", "PROGRAM", "SILICON", "MYSTERY"]
};

app.get('/random-word', (req, res) => {
  const minLength = parseInt(req.query.min) || 3;
  const maxLength = parseInt(req.query.max) || 4;
  
  let length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
  if (!puzzleWords[length]) length = 4;
  
  const array = puzzleWords[length];
  const word = array[Math.floor(Math.random() * array.length)];
  
  res.json({ word });
});

app.post('/check-word', (req, res) => {
  const { grid, word } = req.body;
  
  console.log(`[API /check-word] Received request for word: ${word}`);

  if (!grid || !Array.isArray(grid) || !word) {
    return res.status(400).json({ found: false, type: 'INVALID_INPUT', error: 'Valid grid and word are required.' });
  }

  // Frontend input converted to uppercase (Data Consistency fix)
  const targetWord = word.toUpperCase();

  try {
    const lowerWord = targetWord.toLowerCase();
    let isValidDictWord = false;
    
    // Check local puzzle set
    Object.values(puzzleWords).forEach(arr => {
      if (arr.map(a => a.toLowerCase()).includes(lowerWord)) isValidDictWord = true;
    });
    
    // Check english dictionary
    if (words.check(lowerWord)) isValidDictWord = true;

    if (!isValidDictWord) {
      return res.json({ found: false, type: 'NOT_IN_DICT', error: 'Not a valid dictionary word.' });
    }

    // Standard Grid Validation using DFS
    const result = searchWord(grid, targetWord);
    
    if (!result.found) {
      console.log(`[API /check-word] Valid word '${targetWord}' was NOT found in the grid by DFS.`);
      return res.json({ found: false, type: 'INVALID_PATH', error: 'Word exists in dict but not adjacent in grid.' });
    }

    console.log(`[API /check-word] Word '${targetWord}' successfully found in grid.`);
    res.json({ found: true, path: result.path });
  } catch (error) {
    console.error("Error performing DFS:", error);
    res.status(500).json({ found: false, type: 'SERVER_ERROR', error: 'Internal server error while searching.' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
