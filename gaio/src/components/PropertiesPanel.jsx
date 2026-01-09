import React, { useState } from 'react';

const COLORS = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF', 'transparent'];
const NOTE_COLORS = ['#fef3c7', '#dcfce7', '#dbeafe', '#fce7f3', '#f3f4f6']; // Pastel colors for notes

const PropertiesPanel = ({ 
  selectedElement, 
  updateElementStyle, 
  fillColor, setFillColor,
  strokeColor, setStrokeColor,
  strokeWidth, setStrokeWidth,
  textColor, setTextColor,
  deleteSelected
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleFillChange = (color) => {
    setFillColor(color);
    if (selectedElement) updateElementStyle({ fill: color });
  };

  const handleStrokeChange = (color) => {
    setStrokeColor(color);
    if (selectedElement) updateElementStyle({ stroke: color });
  };
  
  const handleTextColorChange = (color) => {
      setTextColor(color);
      if (selectedElement) updateElementStyle({ textColor: color });
  };

  const handleStrokeWidthChange = (e) => {
    const width = parseInt(e.target.value);
    setStrokeWidth(width);
    if (selectedElement) updateElementStyle({ strokeWidth: width });
  };

  const handleFontSizeChange = (e) => {
      const size = parseInt(e.target.value);
      if (selectedElement) updateElementStyle({ fontSize: size });
  };

  const isNote = selectedElement?.type === 'note';
  const hasText = selectedElement && (
      selectedElement.type === 'text' || 
      selectedElement.type === 'note' || 
      ['rect', 'circle', 'regular'].includes(selectedElement.type) ||
      selectedElement.text
  );
  const currentFontSize = selectedElement?.fontSize || (selectedElement?.type === 'text' ? 20 : 16);

  return (
    <div className={`absolute top-4 right-4 z-10 bg-white shadow-lg border border-gray-200 transition-all duration-300 ${isCollapsed ? 'w-10 h-10 rounded-full overflow-hidden' : 'w-64 p-4 rounded-lg'}`}>
      
      {/* Toggle Button */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={`absolute top-0 right-0 p-2 text-gray-500 hover:text-gray-700 ${isCollapsed ? 'w-full h-full flex items-center justify-center' : ''}`}
        title={isCollapsed ? "Expand Properties" : "Collapse"}
      >
        {isCollapsed ? '⚙️' : '➖'}
      </button>

      {!isCollapsed && (
        <>
            <h3 className="font-bold text-sm mb-3 text-gray-700 pr-6">
                {selectedElement ? (isNote ? 'Edit Note' : 'Edit Element') : 'Default Styles'}
            </h3>

            {/* Font Size for Text Elements */}
            {hasText && (
                <div className="mb-4 bg-gray-50 p-2 rounded">
                    <label className="block text-xs font-bold text-gray-500 mb-1">Font Size: {currentFontSize}px</label>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => updateElementStyle({ fontSize: Math.max(8, currentFontSize - 2) })}
                            className="w-6 h-6 bg-white border rounded text-xs hover:bg-gray-100"
                        >-</button>
                        <input 
                            type="range" 
                            min="8" 
                            max="72" 
                            value={currentFontSize} 
                            onChange={handleFontSizeChange}
                            className="flex-1"
                        />
                         <button 
                            onClick={() => updateElementStyle({ fontSize: Math.min(200, currentFontSize + 2) })}
                            className="w-6 h-6 bg-white border rounded text-xs hover:bg-gray-100"
                        >+</button>
                    </div>
                </div>
            )}

            {/* Note Specific Colors */}
            {isNote && (
                <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-500 mb-1">Note Color</label>
                    <div className="flex flex-wrap gap-1">
                        {NOTE_COLORS.map(c => (
                            <button
                                key={c}
                                onClick={() => handleFillChange(c)}
                                className={`w-6 h-6 rounded-full border ${selectedElement.fill === c ? 'ring-2 ring-blue-500' : 'ring-1 ring-gray-200'}`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {!isNote && (
                <>
                    {/* Stroke Color */}
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-500 mb-1">Stroke Color</label>
                        <div className="flex flex-wrap gap-1">
                        {COLORS.filter(c => c !== 'transparent').map(c => (
                            <button
                            key={c}
                            onClick={() => handleStrokeChange(c)}
                            className={`w-6 h-6 rounded-full border ${strokeColor === c ? 'ring-2 ring-blue-500' : 'ring-1 ring-gray-200'}`}
                            style={{ backgroundColor: c }}
                            />
                        ))}
                        </div>
                    </div>

                    {/* Fill Color */}
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-500 mb-1">Fill Color</label>
                        <div className="flex flex-wrap gap-1">
                        {COLORS.map(c => (
                            <button
                            key={c}
                            onClick={() => handleFillChange(c)}
                            className={`w-6 h-6 rounded-full border relative ${fillColor === c ? 'ring-2 ring-blue-500' : 'ring-1 ring-gray-200'}`}
                            style={{ backgroundColor: c === 'transparent' ? 'white' : c }}
                            title={c}
                            >
                                {c === 'transparent' && <span className="absolute inset-0 flex items-center justify-center text-red-500 text-xs">❌</span>}
                            </button>
                        ))}
                        </div>
                    </div>
                </>
            )}
            
            {/* Text Color */}
            <div className="mb-4">
                <label className="block text-xs font-bold text-gray-500 mb-1">Text Color</label>
                <div className="flex flex-wrap gap-1">
                {COLORS.filter(c => c !== 'transparent').map(c => (
                    <button
                    key={c}
                    onClick={() => handleTextColorChange(c)}
                    className={`w-6 h-6 rounded-full border ${textColor === c ? 'ring-2 ring-blue-500' : 'ring-1 ring-gray-200'}`}
                    style={{ backgroundColor: c }}
                    />
                ))}
                </div>
            </div>

            {/* Stroke Width */}
            {!isNote && (
                <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-500 mb-1">Thickness: {strokeWidth}px</label>
                    <input 
                    type="range" 
                    min="1" 
                    max="20" 
                    value={strokeWidth} 
                    onChange={handleStrokeWidthChange}
                    className="w-full"
                    />
                </div>
            )}

            {selectedElement && (
                <div className="border-t pt-3 mt-2">
                    <button 
                        onClick={deleteSelected}
                        className="w-full bg-red-100 text-red-600 py-2 rounded text-sm hover:bg-red-200"
                    >
                        Delete Selected
                    </button>
                </div>
            )}
            
            <div className="text-xs text-gray-400 mt-2">
                <p>Double click shape to add text.</p>
                <p>Wheel to Zoom. Ctrl+Wheel / Drag for Pan.</p>
                <p>Hold SPACE to Pan. 'P' for Pencil. 'S' for Shape.</p>
            </div>
        </>
      )}
    </div>
  );
};

export default PropertiesPanel;
