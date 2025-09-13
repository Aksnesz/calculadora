import React, { useEffect, useState } from 'react';
import { Dimensions, Image, PanResponder, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

// Tamaño de cada celda en el juego
const CELL_SIZE = 30;
// Número de celdas en el eje X
const GRID_WIDTH = Math.floor(width / CELL_SIZE);
// Número de celdas en el eje Y
const GRID_HEIGHT = Math.floor((height - 100) / CELL_SIZE);

// Direcciones
const DIRECTIONS = {
  UP: 'UP',
  DOWN: 'DOWN',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT'
};

const SnakeGame = () => {
  // Estado del juego
  const [snake, setSnake] = useState([{ x: 5, y: 5 }]);
  const [food, setFood] = useState({ x: 10, y: 10 });
  const [direction, setDirection] = useState(DIRECTIONS.RIGHT);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState('black'); // Estado para el color de fondo

  // Generar comida en una posición aleatoria
  const generateFood = () => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_WIDTH),
      y: Math.floor(Math.random() * GRID_HEIGHT)
    };
    
    // Asegurarse de que la comida no aparezca encima de la serpiente
    const isOnSnake = snake.some(segment => 
      segment.x === newFood.x && segment.y === newFood.y
    );
    
    if (isOnSnake) {
      return generateFood();
    }
    
    return newFood;
  };

  // Cambiar el color de fondo
  const toggleBackgroundColor = () => {
    setBackgroundColor(prevColor => prevColor === 'black' ? 'white' : 'black');
  };

  // Inicializar el juego
  const initGame = () => {
    setSnake([{ x: 5, y: 5 }]);
    setFood(generateFood());
    setDirection(DIRECTIONS.RIGHT);
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    setBackgroundColor('black'); // Resetear el color de fondo a negro
  };

  // Mover la serpiente
  const moveSnake = () => {
    if (gameOver || isPaused) return;

    const head = { ...snake[0] };
    
    // Mover la cabeza según la dirección
    switch (direction) {
      case DIRECTIONS.UP:
        head.y -= 1;
        break;
      case DIRECTIONS.DOWN:
        head.y += 1;
        break;
      case DIRECTIONS.LEFT:
        head.x -= 1;
        break;
      case DIRECTIONS.RIGHT:
        head.x += 1;
        break;
    }

    // Verificar colisiones con los bordes
    if (
      head.x < 0 || 
      head.x >= GRID_WIDTH || 
      head.y < 0 || 
      head.y >= GRID_HEIGHT
    ) {
      setGameOver(true);
      return;
    }

    // Verificar colisiones consigo misma
    for (let i = 0; i < snake.length; i++) {
      if (snake[i].x === head.x && snake[i].y === head.y) {
        setGameOver(true);
        return;
      }
    }

    const newSnake = [head, ...snake];
    let ateFood = false;
    
    // Verificar si comió la comida
    if (head.x === food.x && head.y === food.y) {
      setFood(generateFood());
      setScore(score + 10);
      ateFood = true;
      toggleBackgroundColor(); // Cambiar el color de fondo al comer
    } else {
      newSnake.pop(); // Quitar la cola si no comió
    }
    
    setSnake(newSnake);
  };

  // Configurar el intervalo del juego
  useEffect(() => {
    if (gameOver) return;
    
    const gameInterval = setInterval(moveSnake, 150);
    return () => clearInterval(gameInterval);
  }, [snake, food, direction, gameOver, isPaused]);

  // Configurar controles de teclado
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOver) return;
      
      switch (e.key) {
        case 'ArrowUp':
          if (direction !== DIRECTIONS.DOWN) setDirection(DIRECTIONS.UP);
          break;
        case 'ArrowDown':
          if (direction !== DIRECTIONS.UP) setDirection(DIRECTIONS.DOWN);
          break;
        case 'ArrowLeft':
          if (direction !== DIRECTIONS.RIGHT) setDirection(DIRECTIONS.LEFT);
          break;
        case 'ArrowRight':
          if (direction !== DIRECTIONS.LEFT) setDirection(DIRECTIONS.RIGHT);
          break;
        case ' ':
          setIsPaused(!isPaused);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, gameOver, isPaused]);

  // Configurar controles táctiles
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evt, gestureState) => {
      if (gameOver || isPaused) return;
      
      const { dx, dy } = gestureState;
      
      if (Math.abs(dx) > Math.abs(dy)) {
        // Movimiento horizontal
        if (dx > 0 && direction !== DIRECTIONS.LEFT) {
          setDirection(DIRECTIONS.RIGHT);
        } else if (dx < 0 && direction !== DIRECTIONS.RIGHT) {
          setDirection(DIRECTIONS.LEFT);
        }
      } else {
        // Movimiento vertical
        if (dy > 0 && direction !== DIRECTIONS.UP) {
          setDirection(DIRECTIONS.DOWN);
        } else if (dy < 0 && direction !== DIRECTIONS.DOWN) {
          setDirection(DIRECTIONS.UP);
        }
      }
    }
  });

  // Ajustar el color del texto según el fondo
  const textColor = backgroundColor === 'black' ? 'white' : 'black';
  const buttonBgColor = backgroundColor === 'black' ? '#2196F3' : '#1976D2';
  const overlayBgColor = backgroundColor === 'black' ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.7)';
  const scoreBgColor = backgroundColor === 'black' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.5)';
  const controlsBgColor = backgroundColor === 'black' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.5)';

  // Renderizar la serpiente
  const renderSnake = () => {
    return snake.map((segment, index) => (
      <Image
        key={index}
        source={index === 0 ? require('../../assets/images/cabeza.jpg') : require('../../assets/images/cuerpo.jpg')}
        style={[
          styles.cell,
          {
            left: segment.x * CELL_SIZE,
            top: segment.y * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE
          }
        ]}
      />
    ));
  };

  // Renderizar la comida
  const renderFood = () => (
    <Image
      source={require('../../assets/images/cake.jpg')}
      style={[
        styles.cell,
        {
          left: food.x * CELL_SIZE,
          top: food.y * CELL_SIZE,
          width: CELL_SIZE,
          height: CELL_SIZE
        }
      ]}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.scoreContainer, { backgroundColor: scoreBgColor }]}>
        <Text style={[styles.scoreText, { color: textColor }]}>Puntuación: {score}</Text>
      </View>
      
      <View 
        style={styles.gameContainer}
        {...panResponder.panHandlers}
      >
        {renderSnake()}
        {renderFood()}
        
        {gameOver && (
          <View style={[styles.gameOverlay, { backgroundColor: overlayBgColor }]}>
            <Text style={[styles.gameOverText, { color: textColor }]}>Game Over</Text>
            <TouchableOpacity 
              style={[styles.restartButton, { backgroundColor: buttonBgColor }]} 
              onPress={initGame}
            >
              <Text style={styles.restartButtonText}>Reiniciar</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {isPaused && !gameOver && (
          <View style={[styles.gameOverlay, { backgroundColor: overlayBgColor }]}>
            <Text style={[styles.pausedText, { color: textColor }]}>Pausado</Text>
            <TouchableOpacity 
              style={[styles.restartButton, { backgroundColor: buttonBgColor }]} 
              onPress={() => setIsPaused(false)}
            >
              <Text style={styles.restartButtonText}>Continuar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      <View style={[styles.controls, { backgroundColor: controlsBgColor }]}>
        <TouchableOpacity 
          style={[styles.controlButton, { backgroundColor: buttonBgColor }]} 
          onPress={() => !isPaused && !gameOver && setIsPaused(true)}
        >
          <Text style={styles.controlButtonText}>{isPaused ? 'Reanudar' : 'Pausa'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.controlButton, { backgroundColor: buttonBgColor }]} 
          onPress={initGame}
        >
          <Text style={styles.controlButtonText}>Reiniciar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scoreContainer: {
    padding: 10,
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  gameContainer: {
    flex: 1,
    position: 'relative'
  },
  cell: {
    position: 'absolute'
  },
  gameOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center'
  },
  gameOverText: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 20
  },
  pausedText: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 20
  },
  restartButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5
  },
  restartButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
  controlButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});

export default SnakeGame;