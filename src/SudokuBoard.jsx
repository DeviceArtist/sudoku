
import React from 'react';
import { Button } from 'antd';
import './SudokuBoard.css';

const SudokuBoard = ({ board, initialBoard, selectedCell, setSelectedCell }) => {
  // 获取单元格样式类
  const getCellClassName = (row, col, value) => {
    let className = 'sudoku-cell';
    
    // 选中样式
    if (selectedCell && selectedCell[0] === row && selectedCell[1] === col) {
      className += ' selected';
    }
    
    // 高亮同行同列同宫格
    if (selectedCell) {
      const [selectedRow, selectedCol] = selectedCell;
      if (row === selectedRow || col === selectedCol) {
        className += ' highlighted';
      }
      
      const selectedBoxRow = Math.floor(selectedRow / 3);
      const selectedBoxCol = Math.floor(selectedCol / 3);
      const currentBoxRow = Math.floor(row / 3);
      const currentBoxCol = Math.floor(col / 3);
      
      if (selectedBoxRow === currentBoxRow && selectedBoxCol === currentBoxCol) {
        className += ' highlighted';
      }
    }
    
    // 初始数字样式
    if (initialBoard[row][col] !== 0) {
      className += ' initial';
    }
    
    // 宫格边框
    if (row % 3 === 0) className += ' top-border';
    if (col % 3 === 0) className += ' left-border';
    if (row === 8) className += ' bottom-border';
    if (col === 8) className += ' right-border';
    
    return className;
  };

  return (
    <div className="sudoku-board">
      {board.map((row, rowIndex) => (
        <div key={rowIndex} className="sudoku-row">
          {row.map((cell, colIndex) => (
            <Button
              key={`${rowIndex}-${colIndex}`}
              className={getCellClassName(rowIndex, colIndex, cell)}
              onClick={() => setSelectedCell([rowIndex, colIndex])}
            >
              {cell !== 0 ? cell : ''}
            </Button>
          ))}
        </div>
      ))}
    </div>
  );
};

export default SudokuBoard;