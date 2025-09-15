import React, { useState, useEffect, useRef } from "react";

const ISLMaster = () => {
  // Game State
  const [gameState, setGameState] = useState({
    totalScore: 0,
    wordsLearned: new Set(),
    gamesPlayed: 0,
    currentStreak: 0,
    memoryScore: 0,
    raceScore: 0,
    puzzleScore: 0,
    storyCount: 0,
    detectiveClues: 0,
    questTasks: 0
  });

  const [currentGame, setCurrentGame] = useState(null);
  
  // Memory Game State
  const [memoryCards, setMemoryCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [memoryTime, setMemoryTime] = useState(0);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryMatches, setMemoryMatches] = useState(0);
  const memoryTimerRef = useRef(null);

  // Racing Game State
  const [raceTime, setRaceTime] = useState(60);
  const [currentRaceQuestion, setCurrentRaceQuestion] = useState(null);
  const [raceSpeed, setRaceSpeed] = useState(0);
  const [racePosition, setRacePosition] = useState(20);
  const raceTimerRef = useRef(null);

  // Puzzle Game State
  const [currentPuzzleWord, setCurrentPuzzleWord] = useState(null);
  const [puzzleCompleted, setPuzzleCompleted] = useState(0);
  const [draggedItem, setDraggedItem] = useState(null);

  // Story Game State
  const [currentStory, setCurrentStory] = useState([]);

  // Detective Game State
  const [watchedClues, setWatchedClues] = useState(0);
  const [caseEvidence, setCaseEvidence] = useState({
    person: '', action: '', object: '', location: '', time: ''
  });

  // Quest Game State
  const [currentQuest, setCurrentQuest] = useState(0);
  const [questTasks, setQuestTasks] = useState(0);

  // ISL Vocabulary Database
  const islVocabulary = {
    'HELLO': '👋',
    'THANK_YOU': '🙏',
    'PLEASE': '🤲',
    'SORRY': '😔',
    'FOOD': '🍽️',
    'WATER': '💧',
    'FAMILY': '👨‍👩‍👧‍👦',
    'FRIEND': '🤝',
    'SCHOOL': '🏫',
    'HOME': '🏠',
    'BOOK': '📚',
    'HELP': '🆘',
    'LOVE': '❤️',
    'HAPPY': '😊',
    'SAD': '😢',
    'GOOD': '👍',
    'BAD': '👎',
    'YES': '✅',
    'NO': '❌',
    'MORE': '➕',
    'FINISHED': '✅',
    'BEAUTIFUL': '🌺',
    'TIME': '🕐',
    'MONEY': '💰',
    'WORK': '💼'
  };

  const caseClues = {
    1: { type: 'person', value: 'Student', sign: '👦' },
    2: { type: 'action', value: 'Borrowed', sign: '🤝' },
    3: { type: 'object', value: 'Book', sign: '📚' },
    4: { type: 'location', value: 'Library', sign: '🏛️' },
    5: { type: 'time', value: 'Morning', sign: '🌅' }
  };

  const questScenarios = [
    {
      location: 'School Cafeteria',
      scene: '🏫',
      task: 'You need to order lunch. What sign do you use for "FOOD"?',
      word: 'FOOD',
      options: ['🍽️', '💧', '📚', '🏠']
    },
    {
      location: 'Library',
      scene: '📚',
      task: 'You want to borrow a book. What sign represents "BOOK"?',
      word: 'BOOK',
      options: ['📚', '✏️', '📝', '💰']
    },
    {
      location: 'Home',
      scene: '🏠',
      task: 'You want to tell your family you love them. What sign is "LOVE"?',
      word: 'LOVE',
      options: ['❤️', '😊', '👨‍👩‍👧‍👦', '🤝']
    },
    {
      location: 'Playground',
      scene: '🎮',
      task: 'You want to make a new friend. What sign represents "FRIEND"?',
      word: 'FRIEND',
      options: ['🤝', '👋', '😊', '🎯']
    },
    {
      location: 'Classroom',
      scene: '🎓',
      task: 'You need help with homework. What sign means "HELP"?',
      word: 'HELP',
      options: ['🆘', '✋', '📚', '✏️']
    }
  ];

  // Utility Functions
  const addScore = (points) => {
    setGameState(prev => ({
      ...prev,
      totalScore: prev.totalScore + points
    }));
  };

  const addWordLearned = (word) => {
    setGameState(prev => ({
      ...prev,
      wordsLearned: new Set([...prev.wordsLearned, word])
    }));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Memory Game Functions
  const initMemoryGame = () => {
    const words = Object.keys(islVocabulary).slice(0, 8);
    const cards = [];
    
    words.forEach(word => {
      cards.push({type: 'word', content: word, id: word});
      cards.push({type: 'sign', content: islVocabulary[word], id: word});
    });
    
    setMemoryCards(cards.sort(() => Math.random() - 0.5));
    setFlippedCards([]);
    setMemoryTime(0);
    setMemoryMoves(0);
    setMemoryMatches(0);
    setGameState(prev => ({ ...prev, memoryScore: 0 }));
    
    if (memoryTimerRef.current) clearInterval(memoryTimerRef.current);
    memoryTimerRef.current = setInterval(() => {
      setMemoryTime(prev => prev + 1);
    }, 1000);
  };

  const flipCard = (index) => {
    if (flippedCards.length >= 2 || flippedCards.includes(index)) return;
    
    const newFlipped = [...flippedCards, index];
    setFlippedCards(newFlipped);
    
    if (newFlipped.length === 2) {
      setMemoryMoves(prev => prev + 1);
      
      setTimeout(() => {
        checkMemoryMatch(newFlipped);
      }, 1000);
    }
  };

  const checkMemoryMatch = (flipped) => {
    const [first, second] = flipped;
    const firstCard = memoryCards[first];
    const secondCard = memoryCards[second];
    
    if (firstCard.id === secondCard.id) {
      setMemoryMatches(prev => {
        const newMatches = prev + 1;
        if (newMatches === 8) {
          clearInterval(memoryTimerRef.current);
          setTimeout(() => {
            alert(`Congratulations! You completed the game in ${memoryMoves} moves and ${formatTime(memoryTime)}!`);
          }, 500);
        }
        return newMatches;
      });
      
      setGameState(prev => ({
        ...prev,
        memoryScore: prev.memoryScore + 10,
        totalScore: prev.totalScore + 10,
        currentStreak: prev.currentStreak + 1
      }));
      addWordLearned(firstCard.id);
    } else {
      setGameState(prev => ({
        ...prev,
        currentStreak: Math.max(0, prev.currentStreak - 1)
      }));
    }
    
    setTimeout(() => {
      setFlippedCards([]);
    }, firstCard.id === secondCard.id ? 0 : 500);
  };

  // Racing Game Functions
  const initRacingGame = () => {
    setRaceTime(60);
    setGameState(prev => ({ ...prev, raceScore: 0 }));
    setRaceSpeed(0);
    setRacePosition(20);
    
    generateRaceQuestion();
    
    if (raceTimerRef.current) clearInterval(raceTimerRef.current);
    raceTimerRef.current = setInterval(() => {
      setRaceTime(prev => {
        if (prev <= 1) {
          clearInterval(raceTimerRef.current);
          alert(`Race finished! Final score: ${gameState.raceScore}`);
          return 0;
        }
        return prev - 1;
      });
      setRaceSpeed(prev => Math.max(0, prev - 5));
    }, 1000);
  };

  const generateRaceQuestion = () => {
    const words = Object.keys(islVocabulary);
    const correctWord = words[Math.floor(Math.random() * words.length)];
    const correctSign = islVocabulary[correctWord];
    
    const options = [correctSign];
    while (options.length < 4) {
      const randomSign = Object.values(islVocabulary)[Math.floor(Math.random() * Object.values(islVocabulary).length)];
      if (!options.includes(randomSign)) {
        options.push(randomSign);
      }
    }
    
    setCurrentRaceQuestion({
      word: correctWord,
      correctAnswer: correctSign,
      options: options.sort(() => Math.random() - 0.5)
    });
  };

  const selectRaceOption = (selectedOption) => {
    if (selectedOption === currentRaceQuestion.correctAnswer) {
      setGameState(prev => ({
        ...prev,
        raceScore: prev.raceScore + 10,
        totalScore: prev.totalScore + 10,
        currentStreak: prev.currentStreak + 1
      }));
      addWordLearned(currentRaceQuestion.word);
      setRaceSpeed(prev => prev + 20);
      setRacePosition(prev => Math.min(prev + 50, 90));
    } else {
      setGameState(prev => ({
        ...prev,
        currentStreak: Math.max(0, prev.currentStreak - 1)
      }));
    }
    
    setTimeout(() => {
      if (raceTime > 0) {
        generateRaceQuestion();
      }
    }, 1500);
  };

  // Puzzle Game Functions
  const initPuzzleGame = () => {
    setPuzzleCompleted(0);
    setGameState(prev => ({ ...prev, puzzleScore: 0 }));
    generatePuzzle();
  };

  const generatePuzzle = () => {
    const words = Object.keys(islVocabulary);
    const word = words[Math.floor(Math.random() * words.length)];
    setCurrentPuzzleWord(word);
  };

  const handleDrop = (droppedSign) => {
    if (droppedSign === islVocabulary[currentPuzzleWord]) {
      setPuzzleCompleted(prev => prev + 1);
      setGameState(prev => ({
        ...prev,
        puzzleScore: prev.puzzleScore + 15,
        totalScore: prev.totalScore + 15,
        currentStreak: prev.currentStreak + 1
      }));
      addWordLearned(currentPuzzleWord);
      
      setTimeout(() => {
        if (puzzleCompleted < 9) {
          generatePuzzle();
        } else {
          alert('Congratulations! You completed all puzzles!');
        }
      }, 1000);
    } else {
      setGameState(prev => ({
        ...prev,
        currentStreak: Math.max(0, prev.currentStreak - 1)
      }));
    }
  };

  // Story Game Functions
  const initStoryGame = () => {
    setGameState(prev => ({ ...prev, storyCount: 0 }));
    setCurrentStory([]);
  };

  const addWordToStory = (word) => {
    setCurrentStory(prev => [...prev, word]);
    addWordLearned(word);
  };

  // Detective Game Functions
  const initDetectiveGame = () => {
    setWatchedClues(0);
    setCaseEvidence({ person: '', action: '', object: '', location: '', time: '' });
    setGameState(prev => ({ ...prev, detectiveClues: 0 }));
  };

  const watchClue = (clueNumber) => {
    const clue = caseClues[clueNumber];
    
    if (!caseEvidence[clue.type]) {
      setWatchedClues(prev => prev + 1);
      setGameState(prev => ({
        ...prev,
        detectiveClues: prev.detectiveClues + 1,
        totalScore: prev.totalScore + 5
      }));
      
      setCaseEvidence(prev => ({
        ...prev,
        [clue.type]: clue.value
      }));
      
      addWordLearned(clue.value.toUpperCase());
      alert(`Clue discovered: The ${clue.type} is ${clue.value} (${clue.sign})`);
    }
  };

  // Quest Game Functions
  const initQuestGame = () => {
    setCurrentQuest(0);
    setQuestTasks(0);
    setGameState(prev => ({ ...prev, questTasks: 0 }));
  };

  const selectQuestOption = (selectedOption, quest) => {
    const correctAnswer = islVocabulary[quest.word];
    
    if (selectedOption === correctAnswer) {
      setQuestTasks(prev => prev + 1);
      setGameState(prev => ({
        ...prev,
        questTasks: prev.questTasks + 1,
        totalScore: prev.totalScore + 20,
        currentStreak: prev.currentStreak + 1
      }));
      addWordLearned(quest.word);
      
      setTimeout(() => {
        setCurrentQuest(prev => prev + 1);
      }, 1500);
    } else {
      setGameState(prev => ({
        ...prev,
        currentStreak: Math.max(0, prev.currentStreak - 1)
      }));
    }
  };

  // Game Initialization
  const startGame = (gameType) => {
    setCurrentGame(gameType);
    setGameState(prev => ({ ...prev, gamesPlayed: prev.gamesPlayed + 1 }));
    
    switch(gameType) {
      case 'memory':
        initMemoryGame();
        break;
      case 'racing':
        initRacingGame();
        break;
      case 'puzzle':
        initPuzzleGame();
        break;
      case 'story':
        initStoryGame();
        break;
      case 'detective':
        initDetectiveGame();
        break;
      case 'quest':
        initQuestGame();
        break;
    }
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (memoryTimerRef.current) clearInterval(memoryTimerRef.current);
      if (raceTimerRef.current) clearInterval(raceTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-600 to-purple-800 p-4">
      <div className="w-full max-w-6xl bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
        
        {/* Main Menu */}
        {!currentGame && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-6xl font-bold bg-gradient-to-r from-yellow-400 to-red-500 bg-clip-text text-transparent mb-4">
                🤟 ISL Master
              </h1>
              <p className="text-xl text-white/90">Complete Indian Sign Language Learning Experience</p>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-black/20 rounded-2xl p-6 mb-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400">{gameState.totalScore}</div>
                <div className="text-sm text-white/80">Total Score</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400">{gameState.wordsLearned.size}</div>
                <div className="text-sm text-white/80">Words Learned</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400">{gameState.gamesPlayed}</div>
                <div className="text-sm text-white/80">Games Played</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400">{gameState.currentStreak}</div>
                <div className="text-sm text-white/80">Current Streak</div>
              </div>
            </div>

            {/* Game Mode Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { id: 'memory', icon: '🧠', title: 'Sign Match', desc: 'Classic memory game with ISL signs. Match words with their corresponding signs to improve vocabulary.' },
                { id: 'racing', icon: '🏎️', title: 'Race to Sign', desc: 'Speed challenge! Identify signs quickly to make your car race faster. Test your recall under pressure.' },
                { id: 'puzzle', icon: '🧩', title: 'Sign Puzzle', desc: 'Drag and drop signs to match images. Build your recognition skills with interactive puzzles.' },
                { id: 'story', icon: '📚', title: 'Story Builder', desc: 'Create sentences and stories using ISL signs. Learn grammar and sentence structure creatively.' },
                { id: 'detective', icon: '🕵️', title: 'Sign Detective', desc: 'Solve mysteries by interpreting clues given in sign language. Improve comprehension skills.' },
                { id: 'quest', icon: '🎯', title: 'Sign Quest', desc: 'Navigate interactive scenes using sign language. Learn vocabulary in real-life contexts.' }
              ].map(mode => (
                <div
                  key={mode.id}
                  onClick={() => startGame(mode.id)}
                  className="bg-white/10 rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 hover:transform hover:-translate-y-2 hover:border-yellow-400 border-2 border-transparent hover:shadow-2xl hover:shadow-yellow-400/30 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
                  <div className="text-5xl mb-4">{mode.icon}</div>
                  <h3 className="text-xl font-bold text-yellow-400 mb-3">{mode.title}</h3>
                  <p className="text-sm text-white/80 leading-relaxed">{mode.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Memory Game */}
        {currentGame === 'memory' && (
          <div className="animate-fadeIn">
            <button onClick={() => setCurrentGame(null)} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-full text-white font-semibold mb-6 hover:scale-105 transition-transform">
              ← Back to Menu
            </button>
            <h2 className="text-3xl font-bold text-white mb-4">🧠 Sign Match - Memory Game</h2>
            
            <div className="bg-white/20 h-2 rounded-full mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${(memoryMatches / 8) * 100}%` }}></div>
            </div>
            
            <div className="text-center text-white mb-6">
              <p>Score: {gameState.memoryScore} | Moves: {memoryMoves} | Time: {formatTime(memoryTime)}</p>
            </div>
            
            <div className="grid grid-cols-4 gap-4 max-w-2xl mx-auto mb-6">
              {memoryCards.map((card, index) => (
                <div
                  key={index}
                  onClick={() => flipCard(index)}
                  className={`aspect-square rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-300 text-2xl font-bold ${
                    flippedCards.includes(index)
                      ? memoryMatches > 0 && memoryCards.findIndex(c => c.id === card.id && memoryCards.indexOf(c) !== index) < flippedCards.length 
                        ? 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white animate-pulse'
                        : 'bg-gradient-to-br from-yellow-400 to-orange-500 text-gray-800'
                      : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white hover:scale-105'
                  }`}
                >
                  {flippedCards.includes(index) ? card.content : '?'}
                </div>
              ))}
            </div>
            
            <div className="text-center">
              <button onClick={initMemoryGame} className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-transform">
                New Game
              </button>
            </div>
          </div>
        )}

        {/* Racing Game */}
        {currentGame === 'racing' && currentRaceQuestion && (
          <div className="animate-fadeIn">
            <button onClick={() => setCurrentGame(null)} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-full text-white font-semibold mb-6 hover:scale-105 transition-transform">
              ← Back to Menu
            </button>
            <h2 className="text-3xl font-bold text-white mb-4">🏎️ Race to Sign - Speed Challenge</h2>
            
            <div className="bg-white/20 h-2 rounded-full mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${((60 - raceTime) / 60) * 100}%` }}></div>
            </div>
            
            <div className="text-center text-white mb-6">
              <p>Speed: {raceSpeed} km/h | Score: {gameState.raceScore} | Time: {raceTime}s</p>
            </div>
            
            <div className="bg-gradient-to-r from-gray-700 to-gray-800 h-32 rounded-2xl relative overflow-hidden mb-6">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-4xl transition-all duration-500" style={{ left: `${racePosition}%` }}>
                🏎️
              </div>
            </div>
            
            <div className="text-center mb-6">
              <h3 className="text-2xl text-white">What sign represents: <span className="text-yellow-400 font-bold">{currentRaceQuestion.word}</span></h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
              {currentRaceQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => selectRaceOption(option)}
                  className="bg-white/10 border-2 border-transparent text-white p-4 rounded-xl text-2xl hover:border-yellow-400 hover:bg-yellow-400/20 transition-all duration-300"
                >
                  {option}
                </button>
              ))}
            </div>
            
            <div className="text-center">
              <button onClick={initRacingGame} className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-transform">
                New Race
              </button>
            </div>
          </div>
        )}

        {/* Puzzle Game */}
        {currentGame === 'puzzle' && currentPuzzleWord && (
          <div className="animate-fadeIn">
            <button onClick={() => setCurrentGame(null)} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-full text-white font-semibold mb-6 hover:scale-105 transition-transform">
              ← Back to Menu
            </button>
            <h2 className="text-3xl font-bold text-white mb-4">🧩 Sign Puzzle - Drag & Drop</h2>
            
            <div className="bg-white/20 h-2 rounded-full mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${(puzzleCompleted / 10) * 100}%` }}></div>
            </div>
            
            <div className="text-center text-white mb-6">
              <p>Score: {gameState.puzzleScore} | Completed: {puzzleCompleted}/10</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white/5 rounded-2xl p-6 border-2 border-dashed border-white/30">
                <h3 className="text-xl text-white mb-4">Available Signs</h3>
                <div className="grid grid-cols-3 gap-3">
                  {Object.values(islVocabulary).slice(0, 6).map((sign, index) => (
                    <div
                      key={index}
                      draggable
                      onDragStart={() => setDraggedItem(sign)}
                      className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-4 rounded-xl cursor-grab text-2xl text-center hover:scale-105 transition-transform active:cursor-grabbing"
                    >
                      {sign}
                    </div>
                  ))}
                </div>
              </div>
              
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => draggedItem && handleDrop(draggedItem)}
                className="bg-white/5 rounded-2xl p-6 border-2 border-dashed border-white/30 hover:border-yellow-400 hover:bg-yellow-400/10 transition-all duration-300 text-center"
              >
                <h3 className="text-xl text-white mb-4">Drop signs here to match the word:</h3>
                <h2 className="text-3xl text-yellow-400 font-bold">{currentPuzzleWord}</h2>
              </div>
            </div>
            
            <div className="text-center mt-6">
              <button onClick={generatePuzzle} className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-transform">
                Next Puzzle
              </button>
            </div>
          </div>
        )}

        {/* Story Builder */}
        {currentGame === 'story' && (
          <div className="animate-fadeIn">
            <button onClick={() => setCurrentGame(null)} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-full text-white font-semibold mb-6 hover:scale-105 transition-transform">
              ← Back to Menu
            </button>
            <h2 className="text-3xl font-bold text-white mb-4">📚 Story Builder - Create ISL Sentences</h2>
            
            <div className="bg-white/20 h-2 rounded-full mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min((currentStory.length / 20) * 100, 100)}%` }}></div>
            </div>
            
            <div className="text-center text-white mb-6">
              <p>Sentences Created: {Math.floor(currentStory.length / 5)} | Words Used: {currentStory.length}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/5 rounded-2xl p-6">
                <h3 className="text-xl text-white mb-4">Word Bank</h3>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {Object.keys(islVocabulary).slice(0, 15).map((word, index) => (
                    <div
                      key={index}
                      onClick={() => addWordToStory(word)}
                      className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-4 py-2 rounded-full cursor-pointer hover:scale-105 transition-transform text-center"
                    >
                      {word}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="md:col-span-2 bg-white/5 rounded-2xl p-6 border-2 border-dashed border-white/30">
                <h3 className="text-xl text-white mb-4">Your Story</h3>
                {currentStory.length === 0 ? (
                  <p className="text-white/60">Click words from the word bank to build sentences!</p>
                ) : (
                  <div className="space-y-3">
                    {Array.from({ length: Math.ceil(currentStory.length / 5) }, (_, i) => (
                      <div key={i} className="bg-white/10 p-4 rounded-xl border-l-4 border-yellow-400">
                        {currentStory.slice(i * 5, (i + 1) * 5).join(' → ')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-center mt-6 space-x-4">
              <button onClick={() => setCurrentStory([])} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-transform">
                Clear Story
              </button>
              <button 
                onClick={() => {
                  if (currentStory.length > 0) {
                    addScore(currentStory.length * 2);
                    alert('Story saved! You earned ' + (currentStory.length * 2) + ' points!');
                  }
                }}
                className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-transform"
              >
                Save Story
              </button>
            </div>
          </div>
        )}

        {/* Detective Game */}
        {currentGame === 'detective' && (
          <div className="animate-fadeIn">
            <button onClick={() => setCurrentGame(null)} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-full text-white font-semibold mb-6 hover:scale-105 transition-transform">
              ← Back to Menu
            </button>
            <h2 className="text-3xl font-bold text-white mb-4">🕵️ Sign Detective - Solve the Mystery</h2>
            
            <div className="bg-white/20 h-2 rounded-full mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${(watchedClues / 5) * 100}%` }}></div>
            </div>
            
            <div className="text-center text-white mb-6">
              <p>Case: The Missing Library Book | Clues Found: {watchedClues}/5</p>
            </div>
            
            <div className="bg-black/30 rounded-2xl p-8 text-center mb-6">
              <h3 className="text-xl text-white mb-6">Watch the sign clues and piece together the mystery!</h3>
              <div className="flex flex-wrap justify-center gap-4">
                {[1, 2, 3, 4, 5].map(clueNum => (
                  <div
                    key={clueNum}
                    onClick={() => watchClue(clueNum)}
                    className={`w-24 h-20 rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-300 text-3xl ${
                      caseEvidence[caseClues[clueNum].type] 
                        ? 'bg-gradient-to-br from-yellow-400 to-orange-500' 
                        : 'bg-gradient-to-br from-blue-500 to-purple-600 hover:scale-105'
                    }`}
                  >
                    {caseClues[clueNum].sign}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
              {Object.entries(caseEvidence).map(([key, value]) => (
                <div key={key} className={`bg-white/10 p-4 rounded-xl text-center transition-all duration-300 ${value ? 'border-2 border-yellow-400 opacity-100' : 'opacity-50'}`}>
                  <div className="font-semibold text-white capitalize">{key}:</div>
                  <div className="text-yellow-400">{value || 'Unknown'}</div>
                </div>
              ))}
            </div>
            
            <div className="text-center">
              <button 
                onClick={() => {
                  if (watchedClues >= 5) {
                    const solution = `The ${caseEvidence.person.toLowerCase()} ${caseEvidence.action.toLowerCase()} the ${caseEvidence.object.toLowerCase()} from the ${caseEvidence.location.toLowerCase()} in the ${caseEvidence.time.toLowerCase()}.`;
                    alert(`Case Solved! ${solution}`);
                    addScore(50);
                    setGameState(prev => ({ ...prev, currentStreak: prev.currentStreak + 5 }));
                  } else {
                    alert('You need to watch all clues before solving the case!');
                  }
                }}
                className="bg-gradient-to-r from-purple-500 to-pink-600 px-8 py-4 rounded-xl text-white font-bold text-lg hover:scale-105 transition-transform"
              >
                Solve Case
              </button>
            </div>
          </div>
        )}

        {/* Quest Game */}
        {currentGame === 'quest' && currentQuest < questScenarios.length && (
          <div className="animate-fadeIn">
            <button onClick={() => setCurrentGame(null)} className="bg-gradient-to-r from-red-500 to-orange-600 px-6 py-3 rounded-full text-white font-semibold mb-6 hover:scale-105 transition-transform">
              ← Back to Menu
            </button>
            <h2 className="text-3xl font-bold text-white mb-4">🎯 Sign Quest - Interactive Adventure</h2>
            
            <div className="bg-white/20 h-2 rounded-full mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${(questTasks / 5) * 100}%` }}></div>
            </div>
            
            <div className="text-center text-white mb-6">
              <p>Location: {questScenarios[currentQuest].location} | Tasks: {questTasks}/5</p>
            </div>
            
            <div className="text-center mb-8">
              <div className="text-8xl mb-6">{questScenarios[currentQuest].scene}</div>
              <h3 className="text-xl text-white">{questScenarios[currentQuest].task}</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
              {questScenarios[currentQuest].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => selectQuestOption(option, questScenarios[currentQuest])}
                  className="bg-white/10 border-2 border-transparent text-white p-4 rounded-xl text-2xl hover:border-yellow-400 hover:bg-yellow-400/20 transition-all duration-300"
                >
                  {option}
                </button>
              ))}
            </div>
            
            <div className="text-center">
              <button 
                onClick={() => setCurrentQuest(prev => prev + 1)} 
                className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-transform"
              >
                Next Quest
              </button>
            </div>
          </div>
        )}

        {/* Quest Game - Completed */}
        {currentGame === 'quest' && currentQuest >= questScenarios.length && (
          <div className="animate-fadeIn text-center">
            <h2 className="text-4xl font-bold text-white mb-6">🎉 Congratulations!</h2>
            <p className="text-xl text-white/90 mb-8">You've completed all quests and mastered ISL communication!</p>
            <div className="text-6xl mb-8">🏆</div>
            <button 
              onClick={() => setCurrentGame(null)} 
              className="bg-gradient-to-r from-yellow-400 to-orange-500 px-8 py-4 rounded-xl text-white font-bold text-lg hover:scale-105 transition-transform"
            >
              Return to Main Menu
            </button>
          </div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ISLMaster;