
import React, { useState, useEffect } from 'react';
import { Button, Space, message, Modal } from 'antd';
import { RedoOutlined, CheckOutlined, UndoOutlined,PrinterOutlined } from '@ant-design/icons';
import SudokuBoard from './SudokuBoard';
import './App.css';

const App = () => {
  const [board, setBoard] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [initialBoard, setInitialBoard] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [selectedCell, setSelectedCell] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // 初始化数独游戏
  useEffect(() => {
    generateSudoku();
  }, []);

  // 生成数独题目
  const generateSudoku = () => {
    // 创建一个完整的数独解
    const solution = createSudokuSolution();
    // 挖洞生成题目
    const puzzle = createPuzzle(solution);
    setBoard(puzzle);
    setInitialBoard(puzzle.map(row => [...row]));
    setSelectedCell(null);
    setIsComplete(false);
  };

  // 创建数独解
  const createSudokuSolution = () => {
    const grid = Array(9).fill().map(() => Array(9).fill(0));
    fillGrid(grid);
    return grid;
  };

  // 填充数独网格
  const fillGrid = (grid) => {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
          for (let num of numbers) {
            if (isValidPlacement(grid, row, col, num)) {
              grid[row][col] = num;
              if (fillGrid(grid)) {
                return true;
              }
              grid[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  };

  // 检查数字放置是否有效
  const isValidPlacement = (grid, row, col, num) => {
    // 检查行
    for (let x = 0; x < 9; x++) {
      if (grid[row][x] === num) return false;
    }

    // 检查列
    for (let x = 0; x < 9; x++) {
      if (grid[x][col] === num) return false;
    }

    // 检查3x3宫格
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[startRow + i][startCol + j] === num) return false;
      }
    }

    return true;
  };

  // 生成题目（挖洞）
  const createPuzzle = (solution) => {
    const puzzle = solution.map(row => [...row]);
    // 挖掉40个数字
    let cellsToRemove = 40;
    while (cellsToRemove > 0) {
      const row = Math.floor(Math.random() * 9);
      const col = Math.floor(Math.random() * 9);
      if (puzzle[row][col] !== 0) {
        puzzle[row][col] = 0;
        cellsToRemove--;
      }
    }
    return puzzle;
  };

  // 处理数字输入
  const handleNumberInput = (number) => {
    if (!selectedCell) return;

    const [row, col] = selectedCell;
    // 只能修改非初始数字的格子
    if (initialBoard[row][col] !== 0) return;

    const newBoard = [...board];
    newBoard[row][col] = number;
    setBoard(newBoard);

    // 检查是否完成
    if (isBoardComplete(newBoard)) {
      setIsComplete(true);
      setShowModal(true);
    }
  };

  // 检查数独是否完成
  const isBoardComplete = (board) => {
    // 检查是否有空格
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] === 0) return false;
      }
    }

    // 检查行、列、宫格是否符合规则
    for (let i = 0; i < 9; i++) {
      const rowSet = new Set();
      const colSet = new Set();
      for (let j = 0; j < 9; j++) {
        rowSet.add(board[i][j]);
        colSet.add(board[j][i]);
      }
      if (rowSet.size !== 9 || colSet.size !== 9) return false;
    }

    // 检查3x3宫格
    for (let boxRow = 0; boxRow < 3; boxRow++) {
      for (let boxCol = 0; boxCol < 3; boxCol++) {
        const boxSet = new Set();
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            boxSet.add(board[boxRow * 3 + i][boxCol * 3 + j]);
          }
        }
        if (boxSet.size !== 9) return false;
      }
    }

    return true;
  };

  // 清空用户输入
  const clearUserInput = () => {
    const newBoard = initialBoard.map(row => [...row]);
    setBoard(newBoard);
    setSelectedCell(null);
  };

  // 检查答案
  const checkSolution = () => {
    let errors = [];
    let emptyCells = 0;

    // 检查空格
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] === 0) {
          emptyCells++;
        }
      }
    }

    if (emptyCells > 0) {
      message.warning(`还有 ${emptyCells} 个空格未填写`);
      return;
    }

    // 检查行冲突
    for (let row = 0; row < 9; row++) {
      const rowNumbers = [];
      for (let col = 0; col < 9; col++) {
        if (board[row][col] !== 0) {
          if (rowNumbers.includes(board[row][col])) {
            errors.push(`第 ${row + 1} 行存在重复数字 ${board[row][col]}`);
          }
          rowNumbers.push(board[row][col]);
        }
      }
    }

    // 检查列冲突
    for (let col = 0; col < 9; col++) {
      const colNumbers = [];
      for (let row = 0; row < 9; row++) {
        if (board[row][col] !== 0) {
          if (colNumbers.includes(board[row][col])) {
            errors.push(`第 ${col + 1} 列存在重复数字 ${board[row][col]}`);
          }
          colNumbers.push(board[row][col]);
        }
      }
    }

    // 检查3x3宫格冲突
    for (let boxRow = 0; boxRow < 3; boxRow++) {
      for (let boxCol = 0; boxCol < 3; boxCol++) {
        const boxNumbers = [];
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const row = boxRow * 3 + i;
            const col = boxCol * 3 + j;
            if (board[row][col] !== 0) {
              if (boxNumbers.includes(board[row][col])) {
                errors.push(`第 ${boxRow + 1} 行第 ${boxCol + 1} 列的3x3宫格存在重复数字 ${board[row][col]}`);
              }
              boxNumbers.push(board[row][col]);
            }
          }
        }
      }
    }

    // 显示检查结果
    if (errors.length === 0) {
      message.success('恭喜！数独解答正确');
    } else {
      message.error(`${errors.length} 个错误发现，请检查`);
      // 显示详细错误信息（限制显示前3个错误）
      const displayErrors = errors.slice(0, 3);
      displayErrors.forEach(err => {
        message.warn(err);
      });
      if (errors.length > 3) {
        message.info(`还有 ${errors.length - 3} 个错误...`);
      }
    }
  };

  const printSudoku = () => {
    window.print();
  };

  // 撤销操作
  const undoMove = () => {
    message.info('撤销功能已触发！');
  };

  return (
    <div className="app">
      <div className="game-container">
        <div className="board-section">
          <SudokuBoard
            board={board}
            initialBoard={initialBoard}
            selectedCell={selectedCell}
            setSelectedCell={setSelectedCell}
          />
        </div>

        <div className="controls-section no-print">
          <div className="number-pad">
            <div className="number-row">
              {[1, 2, 3].map(num => (
                <Button
                  key={num}
                  onClick={() => handleNumberInput(num)}
                  className="number-button"
                >
                  {num}
                </Button>
              ))}
            </div>
            <div className="number-row">
              {[4, 5, 6].map(num => (
                <Button
                  key={num}
                  onClick={() => handleNumberInput(num)}
                  className="number-button"
                >
                  {num}
                </Button>
              ))}
            </div>
            <div className="number-row">
              {[7, 8, 9].map(num => (
                <Button
                  key={num}
                  onClick={() => handleNumberInput(num)}
                  className="number-button"
                >
                  {num}
                </Button>
              ))}
            </div>
          </div>

          <Space direction="vertical" style={{ width: '100%' }}>
            <Button
              icon={<RedoOutlined />}
              onClick={generateSudoku}
              block
              size="large"
            >
              新游戏
            </Button>
            <Button
              icon={<CheckOutlined />}
              onClick={checkSolution}
              block
              size="large"
            >
              检查答案
            </Button>
            <Button
              icon={<UndoOutlined />}
              onClick={undoMove}
              block
              size="large"
            >
              撤销
            </Button>
            <Button
              onClick={clearUserInput}
              block
              size="large"
              danger
            >
              清空
            </Button>
            <Button
              icon={<PrinterOutlined />}
              onClick={printSudoku}
              block
              size="large"
            >
              打印
            </Button>
          </Space>
        </div>
      </div>

      <Modal
        title="恭喜！"
        visible={showModal}
        onOk={() => {
          setShowModal(false);
          generateSudoku();
        }}
        onCancel={() => setShowModal(false)}
        okText="再来一局"
        cancelText="继续游戏"
      >
        <p>你成功完成了数独游戏！</p>
      </Modal>
    </div>
  );
};

export default App;