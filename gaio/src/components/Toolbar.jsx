import React, { useState } from 'react';
import { 
  MousePointer2, 
  Hand, 
  Pencil, 
  Type, 
  MessageSquare, 
  StickyNote, 
  Undo2, 
  Redo2, 
  Square, 
  Circle, 
  Triangle, 
  Diamond, 
  Maximize,
  Image as ImageIcon // Added Image Icon
} from 'lucide-react';

const SHAPES = [
  { id: 'rect', label: <Square size={20} /> },
  { id: 'circle', label: <Circle size={20} /> },
  { id: 'triangle', label: <Triangle size={20} /> },
  { id: 'diamond', label: <Diamond size={20} /> },
  { id: 'rounded_rect', label: <Maximize size={20} /> },
];

const TOOLS = [
  { id: 'select', label: <MousePointer2 size={20} />, tooltip: 'Select (V)' },
  { id: 'hand', label: <Hand size={20} />, tooltip: 'Pan (Space)' },
  { id: 'pencil', label: <Pencil size={20} />, tooltip: 'Pencil (P)' },
  { id: 'text', label: <Type size={20} />, tooltip: 'Text (T)' },
  { id: 'note', label: <StickyNote size={20} />, tooltip: 'Sticky Note (N)' },
  { id: 'comment', label: <MessageSquare size={20} />, tooltip: 'Comment (C)' },
];

const Toolbar = ({ currentTool, setTool, undo, redo, currentShape, setShape, onUploadImage }) => {
  const [showShapes, setShowShapes] = useState(false);
  const isShapeTool = SHAPES.some(s => s.id === currentTool);

  const handleShapeClick = () => {
    if (isShapeTool) {
      setShowShapes(!showShapes);
    } else {
      setTool(currentShape || 'rect');
      setShape(currentShape || 'rect');
      setShowShapes(false);
    }
  };

  const handleSelectShape = (shapeId) => {
    setShape(shapeId);
    setTool(shapeId);
    setShowShapes(false);
  };

  const activeShapeLabel = SHAPES.find(s => s.id === (isShapeTool ? currentTool : currentShape))?.label || <Square size={20} />;

  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-xl border border-gray-200">
        {/* Undo/Redo Group */}
        <div className="flex gap-1 border-r pr-2 mr-1">
            <button onClick={undo} className="p-2 hover:bg-gray-100 rounded-full text-gray-700" title="Undo (Ctrl+Z)">
                <Undo2 size={20} />
            </button>
            <button onClick={redo} className="p-2 hover:bg-gray-100 rounded-full text-gray-700" title="Redo (Ctrl+Y)">
                <Redo2 size={20} />
            </button>
        </div>

        {/* Tools */}
        {TOOLS.map((tool) => (
          <div key={tool.id} className="relative group">
            <button
                onClick={() => { setTool(tool.id); setShowShapes(false); }}
                className={`p-2 rounded-full transition-colors ${
                currentTool === tool.id
                    ? 'bg-blue-100 text-blue-600'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
                title={tool.tooltip}
            >
                {tool.label}
            </button>
             {/* Tooltip on Hover */}
            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                {tool.tooltip}
            </span>
          </div>
        ))}

        {/* Shapes Dropdown Trigger */}
        <div className="relative group">
            <button
                onClick={handleShapeClick}
                className={`p-2 rounded-full flex items-center gap-1 transition-colors ${
                isShapeTool
                    ? 'bg-blue-100 text-blue-600'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
                title="Shapes (S)"
            >
                {activeShapeLabel}
            </button>
            {/* Tooltip */}
            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                Shapes (S)
            </span>

            {/* Shapes Menu */}
            {showShapes && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white p-2 rounded-lg shadow-xl border border-gray-200 flex flex-col gap-1 w-12">
                    {SHAPES.map((shape) => (
                        <button
                            key={shape.id}
                            onClick={() => handleSelectShape(shape.id)}
                            className={`p-2 rounded hover:bg-gray-100 flex justify-center text-gray-700 ${currentTool === shape.id ? 'bg-blue-50' : ''}`}
                            title={shape.id}
                        >
                            {shape.label}
                        </button>
                    ))}
                </div>
            )}
        </div>

        {/* Upload Image Button */}
        <div className="border-l pl-2 ml-1 relative group">
            <button 
                onClick={onUploadImage} 
                className="p-2 hover:bg-gray-100 rounded-full text-gray-700" 
                title="Upload Image"
            >
                <ImageIcon size={20} />
            </button>
            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                Upload Image
            </span>
        </div>
    </div>
  );
};

export default Toolbar;
