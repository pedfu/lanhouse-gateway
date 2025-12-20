import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Stage, Layer, Rect, Circle, Line, RegularPolygon, Text, Transformer, Group, Path, Image as KonvaImage, Arrow } from 'react-konva';
import useImage from 'use-image';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X, MessageSquare, Trash2, Loader2, Wand2 } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import Toolbar from './Toolbar';
import PropertiesPanel from './PropertiesPanel';
import { getTier } from '../constants/tiers';

// Helper for images
const URLImage = ({ src, ...props }) => {
  const [image] = useImage(src);
  return <KonvaImage image={image} {...props} />;
};

// Helper Component for Inline Text Editing
const InlineTextEditor = ({ element, stage, onUpdate, onBlur }) => {
    const textAreaRef = useRef(null);

    useEffect(() => {
        if (textAreaRef.current) {
            // Use timeout to ensure focus happens after any immediate mouse events settle
            setTimeout(() => {
                textAreaRef.current?.focus();
            }, 50);
        }
    }, []);

    // Determine position and dimensions based on element type
    let elX = element.x;
    let elY = element.y;
    let elW = element.width || 200;
    let elH = element.height || 100;

    // Adjust for centered shapes
    if (element.type === 'circle' || element.type === 'regular') {
        const radius = element.radius || 50;
        elW = radius * 2;
        elH = radius * 2;
        elX = element.x - radius;
        elY = element.y - radius;
    }

    const absPos = {
        x: elX * stage.scaleX() + stage.x(),
        y: elY * stage.scaleY() + stage.y()
    };
    
    const fontSize = (element.fontSize || (element.type === 'text' ? 20 : 16)) * stage.scaleX();
    const width = elW * stage.scaleX();
    const height = elH * stage.scaleY();
    
    // Check if it's an element that should center text (shapes, notes) vs simple text (left)
    const isTextTool = element.type === 'text';
    const padding = (element.type === 'note' || !isTextTool) ? 10 * stage.scaleX() : 0;
    const textAlign = isTextTool ? 'left' : 'center';

    return (
        <textarea
            ref={textAreaRef}
            value={element.text || ''}
            onChange={(e) => onUpdate(e.target.value)}
            onBlur={onBlur}
            style={{
                position: 'absolute',
                top: absPos.y + 'px',
                left: absPos.x + 'px',
                width: width + 'px',
                height: height + 'px',
                fontSize: fontSize + 'px',
                color: element.textColor || (isTextTool ? element.fill : '#000000'), 
                border: 'none',
                padding: padding + 'px',
                margin: 0,
                background: 'transparent',
                outline: '2px solid #3b82f6',
                resize: 'none',
                overflow: 'hidden',
                lineHeight: 1.2,
                textAlign: textAlign,
                fontFamily: 'sans-serif',
                fontWeight: (element.fontStyle || '').includes('bold') ? 'bold' : 'normal',
                fontStyle: (element.fontStyle || '').includes('italic') ? 'italic' : 'normal',
                textDecoration: element.textDecoration || 'none',
                display: 'flex',
                alignItems: 'center', 
                justifyContent: 'center',
                whiteSpace: 'pre-wrap',
                wordWrap: 'break-word'
            }}
        />
    );
};

const Whiteboard = ({ roomId, user }) => {
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket(roomId, user);
  
  // -- State --
  const [elements, setElements] = useState({});
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [currentTierId, setCurrentTierId] = useState('free');
  
  const [tool, setTool] = useState('select'); 
  const [currentShape, setCurrentShape] = useState('rect');

  const [selectedIds, setSelectedIds] = useState([]);
  const [selectionBox, setSelectionBox] = useState(null); // { x, y, width, height }
  
  // Styles
  const [fillColor, setFillColor] = useState('transparent');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [textColor, setTextColor] = useState('#000000');

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [stageScale, setStageScale] = useState(1);
  
  const [cursors, setCursors] = useState({});
  const [isShiftPressed, setIsShiftPressed] = useState(false);
  const [guides, setGuides] = useState([]);
  const [boardName, setBoardName] = useState('Untitled Board');

  // Clipboard State (Internal)
  const [clipboard, setClipboard] = useState([]); // Array of element objects

  // UI States
  const [expandedCommentId, setExpandedCommentId] = useState(null);
  const [editingId, setEditingId] = useState(null); // For inline text editing
  const [contextMenu, setContextMenu] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const stageRef = useRef(null);
  const transformerRef = useRef(null);
  const isPanning = useRef(false);
  const lastToolRef = useRef(tool);
  const textAreaRef = useRef(null);
  const fileInputRef = useRef(null);
  const lastPanPointer = useRef({ x: 0, y: 0 });

  const [isArrowMode, setIsArrowMode] = useState(false);
  const [arrowStart, setArrowStart] = useState(null); // { id: string, anchor: 'top'|'bottom'|'left'|'right', x, y }
  const [snapAnchor, setSnapAnchor] = useState(null); // { id, edge, x, y } - For visual feedback

  // -- Helper: Get Anchors for an Element --
  const getAnchors = (el) => {
      // Calculate bounding box in absolute coordinates?
      // For simplicity, relative to element's center/top-left based on type.
      // But we need absolute coordinates for the arrow line.
      // It's better to compute on the fly during render or interaction.
      return []; 
  };
  
  // -- Helper: Get Intersection Point --
  // Simplified: Return center of edges with offset
  const getElementEdgeCenter = (el, edge) => {
      let x = el.x;
      let y = el.y;
      let w = el.width || 0;
      let h = el.height || 0;
      const offset = 15; // Distance from edge
      
      if (el.type === 'circle' || el.type === 'regular') {
          const r = el.radius || 0;
          x = el.x - r;
          y = el.y - r;
          w = r * 2;
          h = r * 2;
      }
      
      switch(edge) {
          case 'top': return { x: x + w/2, y: y - offset };
          case 'bottom': return { x: x + w/2, y: y + h + offset };
          case 'left': return { x: x - offset, y: y + h/2 };
          case 'right': return { x: x + w + offset, y: y + h/2 };
          default: return { x: x + w/2, y: y + h/2 };
      }
  };

  const getNearestAnchor = (pointerX, pointerY, elements) => {
      let nearest = null;
      let minDist = 50; // Snap distance

      Object.values(elements).forEach(el => {
          if (el.type === 'line' || el.type === 'arrow' || el.type === 'comment' || el.type === 'group') return; 
          
          ['top', 'bottom', 'left', 'right'].forEach(edge => {
              const p = getElementEdgeCenter(el, edge);
              const dist = Math.sqrt(Math.pow(p.x - pointerX, 2) + Math.pow(p.y - pointerY, 2));
              
              if (dist < minDist) {
                  minDist = dist;
                  nearest = { id: el.id, edge, x: p.x, y: p.y };
              }
          });
      });
      return nearest;
  };

  const handleAnchorMouseDown = (e, el, edge) => {
      e.cancelBubble = true;
      const stage = stageRef.current;
      const pos = getElementEdgeCenter(el, edge);
      
      const id = uuidv4();
      setCurrentId(id);
      setIsDrawing(true);
      
      // Temporarily switch to arrow tool logic without changing global tool state if possible,
      // but to reuse handleMouseMove logic, it's easier to set a flag or tool.
      // Let's rely on isDrawing + currentId check in handleMouseMove.
      // We need to set 'tool' to 'arrow' so mouseMove logic works, or duplicate logic.
      // Let's save previous tool to restore it later?
      lastToolRef.current = tool;
      setTool('arrow');

      const newArrow = {
          id,
          type: 'arrow',
          points: [pos.x, pos.y, pos.x, pos.y],
          stroke: strokeColor,
          strokeWidth: strokeWidth,
          fill: strokeColor,
          start: { id: el.id, edge: edge },
          end: null,
          text: '',
          fontSize: 14
      };
      
      setElements(prev => ({ ...prev, [id]: newArrow }));
  };

  // -- Grid Pattern --
  const gridPattern = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 40; 
    canvas.height = 40;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#e5e7eb'; // tailwind gray-200
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 40);
    ctx.moveTo(0, 0);
    ctx.lineTo(40, 0);
    ctx.stroke();
    return canvas;
  }, []);

  // -- Fetch Board Name --
  useEffect(() => {
      const savedBoards = JSON.parse(localStorage.getItem('gaio-boards')) || [];
      const currentBoard = savedBoards.find(b => b.id === roomId);
      if (currentBoard) {
          setBoardName(currentBoard.name);
      }
  }, [roomId]);

  // -- Fetch Tier --
  useEffect(() => {
    if (user?.id) {
        fetch(`/api/user/${user.id}/status`)
          .then(res => res.json())
          .then(data => {
              if(data.tier) setCurrentTierId(data.tier);
          })
          .catch(err => console.error("Failed to fetch tier", err));
    }
  }, [user]);

  const currentTier = getTier(currentTierId);

  // -- Image Helpers --
  const processImage = (file, src) => {
    const stage = stageRef.current;
    if (!stage) return;
    
    const img = new Image();
    img.src = src;
    img.onload = () => {
        const id = uuidv4();
        // Center on screen roughly
        const center = {
            x: (-stage.x() + stage.width() / 2) / stage.scaleX(),
            y: (-stage.y() + stage.height() / 2) / stage.scaleY()
        };
        
        // Scale down if huge
        let width = img.width;
        let height = img.height;
        if (width > 500) {
            const ratio = 500 / width;
            width = 500;
            height = height * ratio;
        }

        const newElement = {
            id,
            type: 'image',
            src: src,
            x: center.x - width/2,
            y: center.y - height/2,
            width,
            height,
            rotation: 0
        };
        
        setElements(prev => ({ ...prev, [id]: newElement }));
        saveHistory({ ...elements, [id]: newElement });
        if (socket) socket.emit('element-update', { roomId, element: newElement });
    };
  };

  const checkFileSize = (file) => {
      if (file.size > currentTier.maxFileSize) {
          alert(`File too large! Your ${currentTier.name} plan limit is ${(currentTier.maxFileSize/1024/1024).toFixed(0)}MB.`);
          return false;
      }
      return true;
  };

  // -- Copy/Paste Logic --
  const handleCopy = () => {
      if (selectedIds.length === 0) return;
      
      const selectedElements = selectedIds.map(id => elements[id]).filter(Boolean);
      setClipboard(selectedElements);
      
      // Also write to navigator clipboard if it's a single image or text, for external pasting?
      // For now, internal app clipboard is safer for complex objects.
      // But user asked "copy an image ... to another location".
      // If it's an image, we can try to write blob to clipboard.
      if (selectedElements.length === 1 && selectedElements[0].type === 'image') {
          try {
              fetch(selectedElements[0].src)
                  .then(res => res.blob())
                  .then(blob => {
                      const item = new ClipboardItem({ [blob.type]: blob });
                      navigator.clipboard.write([item]).catch(err => console.error("Clipboard write failed", err));
                  });
          } catch(e) {
              console.error("Failed to copy image to system clipboard", e);
          }
      }
  };

  const handlePasteAction = (pastedElements = clipboard) => {
      if (pastedElements.length === 0) return;

      const stage = stageRef.current;
      // Get center of viewport or mouse position?
      // Mouse position is best if triggered by mouse context, but Ctrl+V usually pastes at center or offset.
      // Let's paste at center of screen, or offset from original if original is visible.
      // To keep it simple and consistent:
      // If pasting from internal clipboard, we usually offset slightly from original position.
      
      // Calculate offset based on first element (to keep relative positions of group)
      const offset = 20;
      
      const newIds = [];
      const newElementsMap = {};

      pastedElements.forEach(el => {
          const id = uuidv4();
          newIds.push(id);
          const newEl = {
              ...el,
              id: id,
              x: el.x + offset,
              y: el.y + offset
          };
          newElementsMap[id] = newEl;
          if (socket) socket.emit('element-update', { roomId, element: newEl });
      });

      setElements(prev => ({ ...prev, ...newElementsMap }));
      saveHistory({ ...elements, ...newElementsMap });
      setSelectedIds(newIds);
  };

  const handleDuplicate = () => {
      if (selectedIds.length === 0) return;
      const selectedElements = selectedIds.map(id => elements[id]).filter(Boolean);
      handlePasteAction(selectedElements);
  };

  // -- Socket Events & Paste --
  useEffect(() => {
    // Paste Event Listener
    const handlePaste = (e) => {
        if (editingId || expandedCommentId) return; // Don't paste if editing
        
        const items = e.clipboardData.items;
        let hasImage = false;
        let hasText = false;

        // 1. Check for Images in Clipboard
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                hasImage = true;
                const blob = items[i].getAsFile();
                
                if (!checkFileSize(blob)) return;

                const reader = new FileReader();
                reader.onload = (event) => {
                    processImage(blob, event.target.result);
                };
                reader.readAsDataURL(blob);
            }
        }

        // 2. Check for Text/HTML if no image
        if (!hasImage) {
             const text = e.clipboardData.getData('text/plain');
             const html = e.clipboardData.getData('text/html');
             
             if (text) hasText = true;

             // If we have internal clipboard content and NO external image/rich text, prefer internal paste?
             // Actually, usually Ctrl+V triggers this. If clipboard has system text, we paste text.
             // If clipboard is empty of system types but we have internal state, paste internal.
             
             if (!hasText && !hasImage && clipboard.length > 0) {
                 handlePasteAction();
                 return;
             }

             if (text) {
                 // ... Existing Text Paste Logic ...
                 const id = uuidv4();
                 const stage = stageRef.current;
                 const center = {
                    x: (-stage.x() + stage.width() / 2) / stage.scaleX(),
                    y: (-stage.y() + stage.height() / 2) / stage.scaleY()
                 };

                 let styles = {
                     fontSize: 20,
                     fontStyle: 'normal',
                     textDecoration: '',
                     fill: textColor,
                     fontFamily: 'Arial'
                 };

                 if (html) {
                     const parser = new DOMParser();
                     const doc = parser.parseFromString(html, 'text/html');
                     
                     // Append to hidden div to compute styles
                     const temp = document.createElement('div');
                     temp.style.position = 'absolute';
                     temp.style.visibility = 'hidden';
                     temp.style.pointerEvents = 'none';
                     temp.innerHTML = html;
                     document.body.appendChild(temp);
                     
                     let target = temp.querySelector('*');
                     
                     if (target) {
                        const computed = window.getComputedStyle(target);
                        const fw = computed.fontWeight;
                        const isBold = fw === 'bold' || parseInt(fw) >= 700;
                        const isItalic = computed.fontStyle === 'italic';
                        
                        if (isBold && isItalic) styles.fontStyle = 'italic bold';
                        else if (isBold) styles.fontStyle = 'bold';
                        else if (isItalic) styles.fontStyle = 'italic';

                        if (computed.textDecorationLine.includes('underline')) styles.textDecoration = 'underline';
                        
                        if (computed.color && computed.color !== 'rgba(0, 0, 0, 0)') {
                            styles.fill = computed.color;
                        }
                        
                        const fs = parseInt(computed.fontSize);
                        if (fs && fs > 8) styles.fontSize = fs;
                     }
                     
                     document.body.removeChild(temp);
                 }

                 const newText = {
                     id,
                     type: 'text',
                     x: center.x,
                     y: center.y,
                     text: text,
                     ...styles,
                     width: Math.min(400, text.length * styles.fontSize * 0.6) 
                 };
                 
                 setElements(prev => ({ ...prev, [id]: newText }));
                 saveHistory({ ...elements, [id]: newText });
                 if (socket) socket.emit('element-update', { roomId, element: newText });
            }
        }
    };
    
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [elements, socket, roomId, stagePos, stageScale, editingId, expandedCommentId, currentTierId, textColor, clipboard]);

  useEffect(() => {
    if (!socket) return;
    
    socket.on('room-state', (state) => {
      setElements(state.elements);
      saveHistory(state.elements);
    });

    socket.on('element-update', (element) => {
      setElements((prev) => ({ ...prev, [element.id]: element }));
    });

    socket.on('element-delete', (elementId) => {
      setElements((prev) => {
        const next = { ...prev };
        delete next[elementId];
        return next;
      });
    });

    socket.on('cursor-move', (data) => {
      setCursors(prev => ({ ...prev, [data.socketId]: data }));
    });

    socket.on('user-left', (socketId) => {
      setCursors(prev => {
        const next = { ...prev };
        delete next[socketId];
        return next;
      });
    });

    return () => {
      socket.off('room-state');
      socket.off('element-update');
      socket.off('element-delete');
      socket.off('cursor-move');
      socket.off('user-left');
    };
  }, [socket]);

  // -- History Logic (Local) --
  const saveHistory = (newElements) => {
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyStep > 0) {
      const prevStep = historyStep - 1;
      const prevElements = history[prevStep];
      setHistoryStep(prevStep);
      setElements(prevElements);
      if (socket) {
          Object.values(prevElements).forEach(el => socket.emit('element-update', { roomId, element: el }));
          const currentKeys = Object.keys(elements);
          const prevKeys = Object.keys(prevElements);
          currentKeys.forEach(key => {
              if(!prevKeys.includes(key)) socket.emit('element-delete', { roomId, elementId: key });
          });
      }
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      const nextStep = historyStep + 1;
      const nextElements = history[nextStep];
      setHistoryStep(nextStep);
      setElements(nextElements);
      if (socket) {
        Object.values(nextElements).forEach(el => socket.emit('element-update', { roomId, element: el }));
      }
    }
  };

  // -- Keyboard Shortcuts --
  useEffect(() => {
      const handleKeyDown = (e) => {
          if (e.key === 'Shift') setIsShiftPressed(true);

          if (editingId || expandedCommentId) return; // Don't trigger shortcuts while editing
          if (e.repeat) return; 

          if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            handleUndo();
          }
          if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
             e.preventDefault();
             handleRedo();
          }
          if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
             e.preventDefault(); // Prevent default copy if we handle it
             handleCopy();
          }
          // Note: 'v' is handled by 'paste' event listener usually, but we might want to prevent default if internal
          // Actually, paste event is better for consistency.
          
          if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
             e.preventDefault();
             handleDuplicate();
          }

          if (e.key === 'Delete' && selectedIds.length > 0) {
             handleDeleteSelected();
          }

          if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

          if (e.key === ' ') {
              e.preventDefault();
              lastToolRef.current = tool;
              setTool('hand');
          }
          if (e.key.toLowerCase() === 'a') {
              setTool('arrow');
          }
          if (e.key.toLowerCase() === 'p') {
              setTool('pencil');
          }
          if (e.key.toLowerCase() === 's') {
              setTool(currentShape);
          }
          if (e.key.toLowerCase() === 'v') {
              setTool('select');
          }
          if (e.key.toLowerCase() === 't') {
              setTool('text');
          }
          if (e.key.toLowerCase() === 'c') {
              setTool('comment');
          }
          if (e.key.toLowerCase() === 'n') {
              setTool('note');
          }
      };

      const handleKeyUp = (e) => {
          if (e.key === 'Shift') setIsShiftPressed(false);

          if (e.key === ' ' && tool === 'hand') {
              setTool(lastToolRef.current);
          }
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      return () => {
          window.removeEventListener('keydown', handleKeyDown);
          window.removeEventListener('keyup', handleKeyUp);
      };
  }, [historyStep, history, selectedIds, elements, tool, currentShape, editingId, expandedCommentId, clipboard]);


  // -- Selection Transformer --
  useEffect(() => {
    if (selectedIds.length > 0 && transformerRef.current && stageRef.current) {
        const nodes = selectedIds.map(id => stageRef.current.findOne('#' + id)).filter(Boolean);
        
        if (nodes.length > 0) {
            transformerRef.current.nodes(nodes);
            
            // Toggle keepRatio based on Shift key for single items (especially shapes)
            // For Text/Note, we might want custom behavior still
            const isTextOrNote = nodes.length === 1 && (elements[selectedIds[0]]?.type === 'text' || elements[selectedIds[0]]?.type === 'note');
            
            if (isTextOrNote) {
                // If text/note: keepRatio=true only if Shift is pressed
                // Default behavior (no shift) is independent resizing (wrapping)
                transformerRef.current.keepRatio(isShiftPressed);
                transformerRef.current.enabledAnchors(['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right', 'top-center', 'bottom-center']);
            } else {
                // For regular shapes:
                // Usually Transformer defaults to keepRatio=true for corners?
                // User asked: "if I press shift, keep proportion". This implies default is free?
                // Or "Shift forces proportion" might mean proportion IS lost otherwise.
                // Let's set keepRatio = isShiftPressed.
                // But Konva Transformer default behavior is: corners keep ratio, sides don't.
                // If we set keepRatio={false}, corners are free.
                // So setting keepRatio={isShiftPressed} means:
                // No shift -> free resize. Shift -> locked ratio. This matches user request.
                transformerRef.current.keepRatio(isShiftPressed);
                
                if (nodes.length === 1) {
                     transformerRef.current.enabledAnchors(['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right', 'top-center', 'bottom-center']);
                } else {
                     transformerRef.current.enabledAnchors(['top-left', 'top-right', 'bottom-left', 'bottom-right']);
                }
            }

            transformerRef.current.getLayer().batchDraw();
        } else {
            transformerRef.current.nodes([]);
        }
    } else if (selectedIds.length === 0 && transformerRef.current) {
        transformerRef.current.nodes([]);
    }
  }, [selectedIds, elements, isShiftPressed]);

  // -- Update Element from Properties Panel --
  const updateElementStyle = (newAttrs) => {
    if (selectedIds.length > 0) {
      setElements(prev => {
         const next = { ...prev };
         selectedIds.forEach(id => {
             if (next[id]) {
                 next[id] = { ...next[id], ...newAttrs };
                 if (socket) socket.emit('element-update', { roomId, element: next[id] });
             }
         });
         saveHistory(next);
         return next;
      });
    }
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length > 0) {
        transformerRef.current.nodes([]); 
        
        const next = { ...elements };
        selectedIds.forEach(id => {
            delete next[id];
            if(socket) socket.emit('element-delete', { roomId, elementId: id });
        });
        
        setElements(next);
        saveHistory(next);
        setSelectedIds([]);
    }
  };
  
  const deleteComment = (id) => {
      setExpandedCommentId(null);
      const next = { ...elements };
      delete next[id];
      setElements(next);
      saveHistory(next);
      if(socket) socket.emit('element-delete', { roomId, elementId: id });
  };


  // -- Interactions --

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!checkFileSize(file)) {
        e.target.value = ''; // Reset
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        processImage(file, event.target.result);
        e.target.value = ''; // Reset input
    };
    reader.readAsDataURL(file);
  };

  const handleWheel = (e) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if(!stage) return;

    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();

    const scaleBy = 1.1;
    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;

    if (newScale < 0.1 || newScale > 10) return;

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };

    setStageScale(newScale);
    setStagePos(newPos);
  };

  // -- Global Pan Handling --
  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
        if (isPanning.current) {
            e.preventDefault();
            const dx = e.clientX - lastPanPointer.current.x;
            const dy = e.clientY - lastPanPointer.current.y;
            
            setStagePos(prev => ({
                x: prev.x + dx,
                y: prev.y + dy,
            }));
            
            lastPanPointer.current = { x: e.clientX, y: e.clientY };
        }
    };

    const handleGlobalMouseUp = (e) => {
        if (isPanning.current) {
            isPanning.current = false;
        }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    
    return () => {
        window.removeEventListener('mousemove', handleGlobalMouseMove);
        window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, []);

  const handleMouseDown = (e) => {
    const stage = e.target.getStage();
    const clickedOnEmpty = e.target === stage;

    if (clickedOnEmpty) {
      if (tool === 'select') {
          // If not holding shift/ctrl, clear selection
          if (!e.evt.shiftKey && !e.evt.ctrlKey && !e.evt.metaKey) {
              setSelectedIds([]);
          }
          
          // Start selection box
          const pos = stage.getRelativePointerPosition();
          setSelectionBox({
              x: pos.x,
              y: pos.y,
              width: 0,
              height: 0,
              origX: pos.x, // Store original click pos
              origY: pos.y
          });
      }
      setExpandedCommentId(null);
      setEditingId(null); 
      setContextMenu(null);
    }

    if (tool === 'hand' || e.evt.button === 1) {
        if (e.evt.button === 1) {
             if (tool !== 'hand') {
                 lastToolRef.current = tool;
                 setTool('hand');
             }
        }
        isPanning.current = true;
        lastPanPointer.current = { x: e.evt.clientX, y: e.evt.clientY };
        return;
    }

    if (tool === 'select') return;

    if (tool === 'arrow') {
        const pos = stage.getRelativePointerPosition();
        // Check for start anchor
        const anchor = getNearestAnchor(pos.x, pos.y, elements);
        const startPoint = anchor ? { x: anchor.x, y: anchor.y, connectId: anchor.id, connectEdge: anchor.edge } : { x: pos.x, y: pos.y };

        const id = uuidv4();
        setCurrentId(id);
        setIsDrawing(true);

        const newArrow = {
            id,
            type: 'arrow',
            points: [startPoint.x, startPoint.y, startPoint.x, startPoint.y],
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            fill: strokeColor,
            start: anchor ? { id: anchor.id, edge: anchor.edge } : null,
            end: null,
            text: '',
            fontSize: 14
        };
        
        setElements(prev => ({ ...prev, [id]: newArrow }));
        return;
    }

    // Reset selection if drawing new shape
    setSelectedIds([]);

    const pos = stage.getRelativePointerPosition();
    const id = uuidv4();

    if (tool === 'text') {
        e.evt.preventDefault(); // Prevent default behavior to avoid focus stealing
        // Create new empty text element
        const newTextElement = { 
            id, 
            x: pos.x,
            y: pos.y,
            type: 'text', 
            text: "", // Start empty as requested
            fontSize: 20,
            fill: textColor,
            width: 200 // Default width to allow typing space
        };

        // Add to state
        setElements(prev => ({ ...prev, [id]: newTextElement }));
        
        // Sync with socket
        if (socket) socket.emit('element-update', { roomId, element: newTextElement });
        
        // Save history
        saveHistory({ ...elements, [id]: newTextElement });
        
        // Switch to select tool and immediately enter editing mode
        setTool('select');
        setSelectedIds([id]);
        setEditingId(id); // This triggers the InlineTextEditor which handles focus
        
        return;
    } else if (tool === 'comment') {
        // Create comment immediately without prompt
        const newComment = {
            id,
            x: pos.x,
            y: pos.y,
            type: 'comment',
            text: '', // Start empty
            fill: '#FDE68A',
            author: user?.name || 'Anonymous',
            timestamp: new Date().toISOString()
        };
        setElements(prev => ({ ...prev, [id]: newComment }));
        saveHistory({ ...elements, [id]: newComment });
        if (socket) socket.emit('element-update', { roomId, element: newComment });
        
        setTool('select');
        setExpandedCommentId(id); // Open immediately
        return;
    } else if (tool === 'note') {
        const newNote = {
            id,
            x: pos.x,
            y: pos.y,
            type: 'note',
            width: 150,
            height: 150,
            fill: '#fef3c7', 
            text: 'New Note',
            textColor: '#000000'
        };
        setElements(prev => ({ ...prev, [id]: newNote }));
        saveHistory({ ...elements, [id]: newNote });
        if (socket) socket.emit('element-update', { roomId, element: newNote });
        setTool('select');
        setEditingId(id); 
        return;
    }

    setCurrentId(id);
    setIsDrawing(true);

    let newElement = {
        id,
        x: pos.x,
        y: pos.y,
        fill: fillColor,
        stroke: strokeColor,
        strokeWidth: strokeWidth,
        rotation: 0,
        textColor: textColor,
    };

    if (tool === 'pencil') {
        newElement = { 
            ...newElement, 
            x: 0, 
            y: 0,
            type: 'line', 
            points: [pos.x, pos.y], 
            tension: 0.5, 
            lineCap: 'round', 
            fill: null 
        };
    } else {
        newElement = { ...newElement, type: 'shape_pending', shapeType: tool, width: 0, height: 0, radius: 0 };
    }

    setElements(prev => ({ ...prev, [id]: newElement }));
  };

  const handleMouseMove = (e) => {
    const stage = e.target.getStage();
    
    // Pan is handled globally now, so we remove it from here
    
    // Handle Selection Box Drag
    if (selectionBox) {
        const pos = stage.getRelativePointerPosition();
        const x = Math.min(pos.x, selectionBox.origX);
        const y = Math.min(pos.y, selectionBox.origY);
        const width = Math.abs(pos.x - selectionBox.origX);
        const height = Math.abs(pos.y - selectionBox.origY);
        
        setSelectionBox(prev => ({ ...prev, x, y, width, height }));
        return;
    }

    if (isDrawing && currentId) {
       if (tool === 'pencil') {
           const pos = stage.getRelativePointerPosition();

           setElements(prev => {
                const elem = { ...prev[currentId] };
                if (!elem || elem.type !== 'line') return prev;
                
                elem.points = [...elem.points, pos.x, pos.y];
                
                if (socket) socket.emit('element-update', { roomId, element: elem });
                return { ...prev, [currentId]: elem };
           });
       } else if (tool === 'arrow') {
           const pos = stage.getRelativePointerPosition();
           setElements(prev => {
                const elem = { ...prev[currentId] };
                if (!elem) return prev;
                
                // Snap end position
                const anchor = getNearestAnchor(pos.x, pos.y, elements);
                const endX = anchor ? anchor.x : pos.x;
                const endY = anchor ? anchor.y : pos.y;
                
                elem.points = [elem.points[0], elem.points[1], endX, endY];
                elem.tempEndAnchor = anchor; // Store temporarily for mouseup
                
                // Side effect in render? No, we need state for visual snap feedback
                // We can't setSnapAnchor here inside setElements updater directly if it triggers re-render loop?
                // But setElements triggers render. 
                // We should update snapAnchor state separately or derive it during render?
                // Deriving is better. But we need it for the 'Anchor' dots visibility.
                
                return { ...prev, [currentId]: elem };
           });
           
           // Update visual feedback state
           const anchor = getNearestAnchor(pos.x, pos.y, elements);
           setSnapAnchor(anchor);
       } else {
          const pos = stage.getRelativePointerPosition();
          
          setElements(prev => {
            const elem = { ...prev[currentId] };
            if (!elem) return prev;
    
            if (elem.type === 'shape_pending' || elem.type === 'rect' || elem.type === 'regular' || elem.type === 'circle') {
                if (elem.type === 'shape_pending') {
                    if (elem.shapeType === 'rect') elem.type = 'rect';
                    else if (elem.shapeType === 'rounded_rect') { elem.type = 'rect'; elem.cornerRadius = 10; }
                    else if (elem.shapeType === 'circle') elem.type = 'circle';
                    else if (elem.shapeType === 'triangle') { elem.type = 'regular'; elem.sides = 3; }
                    else if (elem.shapeType === 'diamond') { elem.type = 'regular'; elem.sides = 4; elem.rotation = 45; }
                }
                
                if (elem.type === 'rect') {
                    elem.width = pos.x - elem.x;
                    elem.height = pos.y - elem.y;
                } else {
                    const dx = pos.x - elem.x;
                    const dy = pos.y - elem.y;
                    elem.radius = Math.sqrt(dx*dx + dy*dy);
                }
            }
    
            if (socket) socket.emit('element-update', { roomId, element: elem });
            return { ...prev, [currentId]: elem };
          });
       }
    }

    if (socket) {
      const pos = stage.getRelativePointerPosition();
      socket.emit('cursor-move', { roomId, cursor: { x: pos.x, y: pos.y, user } });
    }
  };

  const getLineGuideStops = (skipShapeId) => {
      const stage = stageRef.current;
      if (!stage) return { vertical: [], horizontal: [] };
      
      const vertical = [];
      const horizontal = [];
      
      // Iterate over all elements in state
      Object.values(elements).forEach(el => {
          if (el.id === skipShapeId || selectedIds.includes(el.id)) return;
          
          // Basic AABB (ignoring rotation for simplicity of calculation, or we could use complex math)
          // Using x, y, width, height directly
          // For circle/regular, x/y is center usually? No, in Konva Rect x/y is top-left. Circle x/y is center.
          // Let's standardize.
          
          let box = { x: el.x, y: el.y, width: el.width || 0, height: el.height || 0 };
          
          if (el.type === 'circle' || el.type === 'regular') {
             // Konva Circle x/y is center. Bounds are x-radius, y-radius
             box.x = el.x - (el.radius || 0);
             box.y = el.y - (el.radius || 0);
             box.width = (el.radius || 0) * 2;
             box.height = (el.radius || 0) * 2;
          } else if (el.type === 'line') {
              // Skip lines for snapping for now
              return;
          }
          
          // Vertical Lines (Vertical stops are X coordinates)
          vertical.push(box.x); // Left
          vertical.push(box.x + box.width); // Right
          vertical.push(box.x + box.width / 2); // Center
          
          // Horizontal Lines (Horizontal stops are Y coordinates)
          horizontal.push(box.y); // Top
          horizontal.push(box.y + box.height); // Bottom
          horizontal.push(box.y + box.height / 2); // Center
      });
      
      // Add stage center/edges if needed? No, usually just objects.
      return { vertical, horizontal };
  };

  const getObjectSnappingEdges = (node) => {
      const box = node.getClientRect({ skipTransform: false }); // Get absolute bounding box
      const absPos = node.absolutePosition();
      
      const p = node.position();
      const boxRect = node.getClientRect({ relativeTo: node.getParent() });
      
      return {
          vertical: [
              { guide: boxRect.x, offset: boxRect.x - p.x, snap: 'start' },
              { guide: boxRect.x + boxRect.width / 2, offset: boxRect.x + boxRect.width / 2 - p.x, snap: 'center' },
              { guide: boxRect.x + boxRect.width, offset: boxRect.x + boxRect.width - p.x, snap: 'end' },
          ],
          horizontal: [
              { guide: boxRect.y, offset: boxRect.y - p.y, snap: 'start' },
              { guide: boxRect.y + boxRect.height / 2, offset: boxRect.y + boxRect.height / 2 - p.y, snap: 'center' },
              { guide: boxRect.y + boxRect.height, offset: boxRect.y + boxRect.height - p.y, snap: 'end' },
          ],
      };
  };

  const handleDragMove = (e) => {
    const stage = e.target.getStage();
    const id = e.target.id();
    
    // Update arrow positions if connected elements move
    // This requires iterating all arrows to check connections?
    // Efficient way: store connected arrows in element? Or just filter.
    // For MVP, filter arrows.
    if (elements[id] && elements[id].type !== 'arrow') {
        const movedEl = elements[id]; // Actually we need the new pos.
        // Node position is updated by Konva drag.
        // We need to update any arrow connected to this ID.
        
        // We can't update state during drag efficiently for every frame if many arrows?
        // But Konva is fast.
        // Let's defer full update to dragEnd?
        // No, user wants to see arrow move.
        // We need to update arrow state.
        
        // Find arrows connected to this
        const connectedArrows = Object.values(elements).filter(el => 
            el.type === 'arrow' && (el.start?.id === id || el.end?.id === id)
        );
        
        if (connectedArrows.length > 0) {
             // We need to trigger re-render of arrows.
             // Since state update might be slow/laggy on drag, maybe update manually?
             // But we use declarative react-konva.
             // We must update state.
             
             // Wait, handleDragMove updates local node position but NOT React state 'elements'.
             // So 'elements' still has old position of the shape.
             // Arrow render logic uses 'elements'.
             // So arrows won't move until 'handleDragEnd'.
             
             // To make arrows follow:
             // 1. Update state on dragMove? (Performance cost)
             // 2. Use Konva's imperative update on arrow nodes?
             
             // Option 1 is easiest code-wise. Let's try it.
             // BUT updating 'elements' on every mouse move is heavy.
             // We can update just the moved element in state?
             // handleDragMove is throttled usually?
             
             // Let's implement a lighter update:
             // We are not updating state for the dragged element here usually (only in dragEnd).
             // But for arrows to follow, we must know the new position.
             // Let's update state for the dragged element.
             
             const node = e.target;
             setElements(prev => {
                 const next = { ...prev };
                 next[id] = { ...next[id], x: node.x(), y: node.y() };
                 
                 // Also update arrows explicitly if needed, but renderElement handles dynamic points calculation if start/end are set!
                 // renderElement uses 'elements[el.start.id]'.
                 // So if we update the dragged element in 'elements', renderElement(arrow) will pick it up.
                 return next;
             });
        }
    }
    
    // Snapping logic...
    if (e.target.getParent() === stageRef.current?.getLayers()[1]) { // Ensure it's an element layer node
        // Actually we can just check if it's one of our elements
        const id = e.target.id();
        if (elements[id]) {
            const node = e.target;
            const GUIDELINE_OFFSET = 5;
            
            // Find all stops
            const guideStops = getLineGuideStops(id);
            const itemEdges = getObjectSnappingEdges(node);
            
            let guides = [];
            let absPos = node.absolutePosition(); // We manipulate position via setAttrs usually, but here directly modifying node during drag
            let pos = node.position();
            let minV = null;
            let minH = null;
            
            // Find vertical snap
            itemEdges.vertical.forEach(edge => {
                guideStops.vertical.forEach(stop => {
                    const diff = Math.abs(stop - edge.guide);
                    if (diff < GUIDELINE_OFFSET) {
                         if (!minV || diff < minV.diff) {
                             minV = { lineGuide: stop, diff, snap: edge.snap, offset: edge.offset };
                         }
                    }
                });
            });
            
            // Find horizontal snap
            itemEdges.horizontal.forEach(edge => {
                guideStops.horizontal.forEach(stop => {
                    const diff = Math.abs(stop - edge.guide);
                    if (diff < GUIDELINE_OFFSET) {
                        if (!minH || diff < minH.diff) {
                            minH = { lineGuide: stop, diff, snap: edge.snap, offset: edge.offset };
                        }
                    }
                });
            });
            
            // Apply snap
            if (minV) {
                pos.x = minV.lineGuide - minV.offset;
                guides.push({
                    orientation: 'V',
                    lineGuide: minV.lineGuide,
                });
            }
            if (minH) {
                pos.y = minH.lineGuide - minH.offset;
                guides.push({
                    orientation: 'H',
                    lineGuide: minH.lineGuide,
                });
            }
            
            node.position(pos);
            
            // Generate guide lines points
            const guideLines = [];
            guides.forEach(g => {
                if (g.orientation === 'V') {
                    guideLines.push({
                        points: [g.lineGuide, -6000, g.lineGuide, 6000], // Infinite vertical line
                    });
                } else {
                    guideLines.push({
                        points: [-6000, g.lineGuide, 6000, g.lineGuide], // Infinite horizontal line
                    });
                }
            });
            setGuides(guideLines);
        }
    }
  };

  const handleMouseUp = (e) => {
    // Pan end handled globally
    
    // Finalize Selection Box
    if (selectionBox) {
        const box = selectionBox;
        setSelectionBox(null);
        
        // Find intersecting elements
        const selected = [];
        const stage = stageRef.current;
        
        Object.values(elements).forEach(el => {
            // Skip checking logic for pencil lines for simplicity in this pass, or implement bounds calc
            // For rect/circle/image/text/note:
            let elX = el.x;
            let elY = el.y;
            let elW = 0;
            let elH = 0;
            
            if (el.type === 'rect' || el.type === 'image' || el.type === 'text' || el.type === 'note') {
                elW = el.width || 0;
                elH = el.height || 0;
            } else if (el.type === 'circle' || el.type === 'regular') {
                elX = el.x - (el.radius || 0);
                elY = el.y - (el.radius || 0);
                elW = (el.radius || 0) * 2;
                elH = (el.radius || 0) * 2;
            }
            
            // Check intersection (AABB)
            if (
                box.x < elX + elW &&
                box.x + box.width > elX &&
                box.y < elY + elH &&
                box.y + box.height > elY
            ) {
                selected.push(el.id);
            }
        });
        
        if (selected.length > 0) {
            // Merge if shift pressed
            if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
                setSelectedIds(prev => [...new Set([...prev, ...selected])]);
            } else {
                setSelectedIds(selected);
            }
        }
        return;
    }

    if (e && e.evt && e.evt.button === 1) {
         if (lastToolRef.current && lastToolRef.current !== 'hand') {
             setTool(lastToolRef.current);
         }
    }

    if (isDrawing) {
      if (currentId && elements[currentId]) {
          if (elements[currentId].type === 'arrow') {
              setElements(prev => {
                  const elem = { ...prev[currentId] };
                  if (elem.tempEndAnchor) {
                      elem.end = { id: elem.tempEndAnchor.id, edge: elem.tempEndAnchor.edge };
                      delete elem.tempEndAnchor;
                  }
                  if (socket) socket.emit('element-update', { roomId, element: elem });
                  return { ...prev, [currentId]: elem };
              });
          } else if (elements[currentId].type === 'shape_pending') {
              setElements(prev => {
                  const elem = { ...prev[currentId] };
                  const defaultSize = 100;
              
                  if (elem.shapeType === 'rect') { elem.type = 'rect'; elem.width = defaultSize; elem.height = defaultSize; }
                  else if (elem.shapeType === 'rounded_rect') { elem.type = 'rect'; elem.width = defaultSize; elem.height = defaultSize; elem.cornerRadius = 10; }
                  else if (elem.shapeType === 'circle') { elem.type = 'circle'; elem.radius = defaultSize/2; }
                  else if (elem.shapeType === 'triangle') { elem.type = 'regular'; elem.sides = 3; elem.radius = defaultSize/2; }
                  else if (elem.shapeType === 'diamond') { elem.type = 'regular'; elem.sides = 4; elem.radius = defaultSize/2; elem.rotation = 45; }
              
                  delete elem.shapeType;
              
                  if (socket) socket.emit('element-update', { roomId, element: elem });
                  return { ...prev, [currentId]: elem };
              });
          }
      }

      if (tool !== 'pencil' && tool !== 'select' && tool !== 'hand') {
          setTool('select');
      }
      
      // Restore previous tool if we auto-switched for arrow drag
      if (lastToolRef.current && tool === 'arrow') {
          setTool(lastToolRef.current); 
      } else {
          setTool('select');
      }

      setIsDrawing(false);
      setSnapAnchor(null);
      saveHistory(elements);
      setCurrentId(null);
    }
  };

  const handleElementClick = (e, id) => {
      setContextMenu(null);
      const el = elements[id];
      if (tool === 'select') {
          e.cancelBubble = true;
          
          if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
              // Toggle selection
              if (selectedIds.includes(id)) {
                  setSelectedIds(prev => prev.filter(item => item !== id));
              } else {
                  setSelectedIds(prev => [...prev, id]);
              }
          } else {
              // Single selection
              setSelectedIds([id]);
          }
      }
      if (el.type === 'comment') {
          e.cancelBubble = true;
          setExpandedCommentId(expandedCommentId === id ? null : id);
      }
  };

  const handleElementDblClick = (e, id) => {
      if (tool === 'select' || tool === 'hand') {
          const el = elements[id];
          if (el.type === 'arrow') {
              // Edit arrow text
              const text = prompt("Enter text for arrow:", el.text || "");
              if (text !== null) {
                  setElements(prev => {
                      const updated = { ...prev[id], text: text };
                      if (socket) socket.emit('element-update', { roomId, element: updated });
                      return { ...prev, [id]: updated };
                  });
              }
              return;
          }
          if (el.type !== 'line') {
              setEditingId(id);
          }
      }
  };

  const handleContextMenu = (e, id) => {
      e.evt.preventDefault();
      const el = elements[id];
      if (el.type === 'text') {
          const stage = stageRef.current;
          const ptr = stage.getPointerPosition();
          setContextMenu({
              x: ptr.x,
              y: ptr.y,
              elementId: id
          });
      }
  };

  // -- HTML Text Processing Helper --
  // Parses HTML text into segments with style information and line breaks
  const parseHTMLText = (htmlText) => {
    if (!htmlText || typeof htmlText !== 'string') return [{ text: '', style: 'normal', isLineBreak: false }];

    const segments = [];
    
    // First, split by <br> tags to handle line breaks
    const lines = htmlText.split(/<br\s*\/?>/i);
    
    lines.forEach((line, lineIndex) => {
      if (lineIndex > 0) {
        // Add line break before this line (except for the first line)
        segments.push({ text: '', style: 'normal', isLineBreak: true });
      }
      
      // Process inline tags: <b>, <i>, <strong>, <em>
      // Use a simple approach: process tags iteratively, handling nested tags
      let lineText = line;
      let currentPos = 0;
      
      // Helper function to get style from tag name
      const getStyleFromTag = (tag) => {
        const t = tag.toLowerCase();
        if (t === 'b' || t === 'strong') return 'bold';
        if (t === 'i' || t === 'em') return 'italic';
        return 'normal';
      };
      
      // Helper function to combine styles
      const combineStyles = (style1, style2) => {
        if (style1 === 'bold' && style2 === 'italic') return 'bold italic';
        if (style1 === 'italic' && style2 === 'bold') return 'bold italic';
        if (style1 === 'bold italic' || style2 === 'bold italic') return 'bold italic';
        return style1 !== 'normal' ? style1 : style2;
      };
      
      // Process tags using a stack to handle nesting
      const processTags = (text, baseStyle = 'normal') => {
        const result = [];
        let pos = 0;
        const tagRegex = /<(b|i|strong|em)>(.*?)<\/\1>/gi;
        let match;
        const matches = [];
        
        // Find all tags
        while ((match = tagRegex.exec(text)) !== null) {
          matches.push({
            index: match.index,
            endIndex: match.index + match[0].length,
            tag: match[1],
            content: match[2]
          });
        }
        
        // Sort by index
        matches.sort((a, b) => a.index - b.index);
        
        // Process matches
        matches.forEach(tagMatch => {
          // Add text before tag
          if (tagMatch.index > pos) {
            const beforeText = text.slice(pos, tagMatch.index);
            if (beforeText) {
              result.push({ text: beforeText, style: baseStyle });
            }
          }
          
          // Process tag content (may have nested tags)
          const tagStyle = getStyleFromTag(tagMatch.tag);
          const combinedStyle = combineStyles(baseStyle, tagStyle);
          
          // Check if content has nested tags
          if (/<(b|i|strong|em)>/i.test(tagMatch.content)) {
            // Recursively process nested content
            const nested = processTags(tagMatch.content, combinedStyle);
            result.push(...nested);
          } else {
            // No nested tags, just add content
            if (tagMatch.content) {
              result.push({ text: tagMatch.content, style: combinedStyle });
            }
          }
          
          pos = tagMatch.endIndex;
        });
        
        // Add remaining text
        if (pos < text.length) {
          const remaining = text.slice(pos);
          if (remaining) {
            result.push({ text: remaining, style: baseStyle });
          }
        }
        
        // If no tags found, return the whole text
        if (matches.length === 0 && text) {
          result.push({ text, style: baseStyle });
        }
        
        return result;
      };
      
      // Process the line
      const lineSegments = processTags(lineText);
      lineSegments.forEach(seg => {
        segments.push({ ...seg, isLineBreak: false });
      });
    });

    return segments.length > 0 ? segments : [{ text: htmlText, style: 'normal', isLineBreak: false }];
  };

  // -- Render Text with HTML Tags Helper --
  // Renders HTML text using Konva Text components with proper styling
  const renderHTMLText = (text, props) => {
    // Check if text contains HTML tags
    const hasHTML = text && /<(b|i|br|strong|em)>/i.test(text);
    
    if (!hasHTML) {
      // No HTML, render as simple text
      return (
        <Text
          {...props}
          text={text || ''}
        />
      );
    }

    // Parse HTML into segments
    const segments = parseHTMLText(text);
    const baseProps = { ...props };
    delete baseProps.text; // Remove text from base props
    delete baseProps.x;
    delete baseProps.y;
    
    const fontSize = props.fontSize || 16;
    const lineHeight = fontSize * 1.3;
    const padding = props.padding || 10;
    const width = props.width || 200;
    const align = props.align || 'left';
    const verticalAlign = props.verticalAlign || 'top';
    
    // Group segments into lines (handling <br> tags)
    const lines = [];
    let currentLine = [];
    
    segments.forEach(segment => {
      if (segment.isLineBreak) {
        if (currentLine.length > 0) {
          lines.push([...currentLine]);
          currentLine = [];
        }
      } else if (segment.text) {
        currentLine.push(segment);
      }
    });
    
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }
    
    if (lines.length === 0) {
      return <Text {...baseProps} x={props.x || 0} y={props.y || 0} text="" />;
    }
    
    // Calculate total height for vertical alignment
    const totalHeight = lines.length * lineHeight;
    const startY = verticalAlign === 'middle' ? -(totalHeight / 2) : 
                   verticalAlign === 'bottom' ? -totalHeight : 0;
    
    // Render each line as a Group with inline Text segments
    return (
      <Group x={props.x || 0} y={props.y || 0}>
        {lines.map((lineSegments, lineIndex) => {
          const lineY = startY + (lineIndex * lineHeight);
          
          // Calculate X position for each segment (inline layout)
          let currentX = padding;
          
          // Measure total line width for alignment
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          let totalLineWidth = 0;
          
          lineSegments.forEach(segment => {
            const fontStyle = segment.style === 'bold' ? 'bold' : 
                             segment.style === 'italic' ? 'italic' : 
                             segment.style === 'bold italic' ? 'bold italic' : 'normal';
            ctx.font = `${fontStyle} ${fontSize}px sans-serif`;
            totalLineWidth += ctx.measureText(segment.text).width;
          });
          
          // Adjust starting X based on alignment
          if (align === 'center') {
            currentX = (width - totalLineWidth) / 2;
          } else if (align === 'right') {
            currentX = width - totalLineWidth - padding;
          }
          
          return (
            <Group key={lineIndex} y={lineY}>
              {lineSegments.map((segment, segIndex) => {
                const segmentX = currentX;
                
                // Measure text width for next segment
                const fontStyle = segment.style === 'bold' ? 'bold' : 
                                 segment.style === 'italic' ? 'italic' : 
                                 segment.style === 'bold italic' ? 'bold italic' : 'normal';
                ctx.font = `${fontStyle} ${fontSize}px sans-serif`;
                const textWidth = ctx.measureText(segment.text).width;
                
                currentX += textWidth;
                
                return (
                  <Text
                    key={segIndex}
                    x={segmentX}
                    y={0}
                    text={segment.text}
                    fontSize={fontSize}
                    fill={props.fill || '#000000'}
                    fontStyle={fontStyle}
                    align="left"
                    verticalAlign="top"
                    listening={false}
                  />
                );
              })}
            </Group>
          );
        })}
      </Group>
    );
  };

  // -- Helper: Calculate optimal element size based on text content --
  const calculateOptimalSize = (text, elementType, fontSize = 16, maxWidth = 300) => {
      if (!text || text.trim() === '') {
          return { width: 160, height: 100 }; // Default fallback
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Set font properties similar to Konva Text
      ctx.font = `${fontSize}px sans-serif`;

      // Split text into words and create lines that fit within maxWidth
      const words = text.split(' ');
      const lines = [];
      let currentLine = '';
      const maxLineWidth = maxWidth - 40; // Account for padding

      words.forEach(word => {
          const testLine = currentLine + (currentLine ? ' ' : '') + word;
          const metrics = ctx.measureText(testLine);

          if (metrics.width > maxLineWidth && currentLine) {
              lines.push(currentLine);
              currentLine = word;
          } else {
              currentLine = testLine;
          }
      });

      if (currentLine) {
          lines.push(currentLine);
      }

      // Calculate dimensions
      let maxLineWidthActual = 0;
      const lineHeight = fontSize * 1.3; // Better line height for readability
      const totalHeight = lines.length * lineHeight;

      lines.forEach(line => {
          const metrics = ctx.measureText(line);
          maxLineWidthActual = Math.max(maxLineWidthActual, metrics.width);
      });

      // Apply generous padding for comfortable reading
      const horizontalPadding = 30; // More padding for better readability
      const verticalPadding = 25;

      let optimalWidth = Math.min(maxLineWidthActual + (horizontalPadding * 2), maxWidth);
      let optimalHeight = Math.max(totalHeight + (verticalPadding * 2), 80); // Minimum readable height

      // Ensure minimum dimensions for different element types
      if (elementType === 'note') {
          optimalWidth = Math.max(optimalWidth, 160); // Minimum width for notes
          optimalHeight = Math.max(optimalHeight, 100); // Minimum height for notes
      } else if (elementType === 'comment') {
          optimalWidth = Math.max(optimalWidth, 120); // Smaller minimum for comments
          optimalHeight = Math.max(optimalHeight, 60);
      } else if (elementType === 'rect') {
          optimalWidth = Math.max(optimalWidth, 140);
          optimalHeight = Math.max(optimalHeight, 90);
      } else if (elementType === 'circle' || elementType === 'regular') {
          // For circular shapes, use the larger dimension as radius
          const maxDimension = Math.max(optimalWidth, optimalHeight);
          const radius = Math.max(maxDimension / 2, 50);
          optimalWidth = radius * 2;
          optimalHeight = radius * 2;
      }

      return {
          width: Math.round(optimalWidth),
          height: Math.round(optimalHeight)
      };
  };

  const handleOrganizeText = async () => {
      if (!contextMenu) return;
      const { elementId } = contextMenu;
      const originalEl = elements[elementId];
      if (!originalEl || !originalEl.text) return;

      setContextMenu(null);
      setIsGenerating(true);

      try {
          // Limit text to 5k characters to avoid API issues
          const maxLength = 5000;
          let textToSend = originalEl.text;
          if (textToSend.length > maxLength) {
              textToSend = textToSend.substring(0, maxLength) + '...';
              console.log(`[AI] Text truncated to ${maxLength} characters`);
          }

          const res = await fetch('/api/ai/organize', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: textToSend })
          });
          const data = await res.json();
          
          if (data.elements) {
              // Use AI-provided elements with their coordinates
              // Adjust coordinates relative to the original element position
              const baseX = originalEl.x;
              const baseY = originalEl.y + (originalEl.height || 50) + 50;

              // First pass: ensure all elements have unique IDs
              const elementsWithIds = data.elements.map((el, index) => ({
                  ...el,
                  id: el.id || `ai_elem_${index}_${Date.now()}`
              }));

              // Create a map of old IDs to new IDs for arrow references
              const idMap = {};
              elementsWithIds.forEach(el => {
                  if (el.id) {
                      idMap[el.id] = el.id; // Keep original ID if valid
                  }
              });

              // Separate elements and arrows for processing
              const nonArrowElements = elementsWithIds.filter(el => el.type !== 'arrow');
              const arrowElements = elementsWithIds.filter(el => el.type === 'arrow');

              // Process non-arrow elements first
              const processedElements = nonArrowElements.map((el) => {
                  // Calculate optimal size if needed
                  let optimalSize = { width: el.width || 200, height: el.height || 100 };
                  if (el.text && el.text.trim()) {
                      const fontSize = el.fontSize || 16;
                      optimalSize = calculateOptimalSize(el.text, el.type, fontSize);
                  }

                  return {
                      ...el,
                      // Use AI coordinates but offset from original element
                      x: (el.x || 0) + baseX,
                      y: (el.y || 0) + baseY,
                      width: Math.max(optimalSize.width, el.width || 200),
                      height: Math.max(optimalSize.height, el.height || 100),
                      // Ensure required properties
                      stroke: el.stroke || '#666666',
                      strokeWidth: el.strokeWidth || 2,
                      fill: el.fill || '#E8F5E9',
                      fontSize: el.fontSize || 16,
                      rotation: el.rotation || 0
                  };
              });

              // Process arrows after elements (so IDs exist)
              const processedArrows = arrowElements.map((el) => {
                  // Update start/end IDs if they were remapped
                  const startId = el.start?.id ? (idMap[el.start.id] || el.start.id) : null;
                  const endId = el.end?.id ? (idMap[el.end.id] || el.end.id) : null;

                  return {
                      ...el,
                      stroke: el.stroke || '#666666',
                      strokeWidth: el.strokeWidth || 3,
                      fill: el.fill || el.stroke || '#666666',
                      // Update start/end with correct IDs
                      start: startId ? { id: startId, edge: el.start?.edge || 'bottom' } : null,
                      end: endId ? { id: endId, edge: el.end?.edge || 'top' } : null,
                      // Arrows will calculate points dynamically from start/end
                      // If points are provided, use them; otherwise they'll be calculated
                      points: el.points || [0, 0, 0, 0]
                  };
              });

              // Combine elements and arrows (elements first, then arrows)
              const adjustedElements = [...processedElements, ...processedArrows];
              
              // Remove the original text element
              setElements(prev => {
                  const next = { ...prev };
                  delete next[elementId];
                  if(socket) socket.emit('element-delete', { roomId, elementId: elementId });
                  return next;
              });

              animateCreation(adjustedElements);
          } else {
              setIsGenerating(false);
          }
      } catch (error) {
          console.error("Failed to organize text:", error);
          setIsGenerating(false);
          alert("Failed to generate structure.");
      }
  };

  const animateCreation = (newElementsList) => {
      let i = 0;
      const interval = setInterval(() => {
          if (i >= newElementsList.length) {
              clearInterval(interval);
              setIsGenerating(false);
              // Save history after all added
              // But we can't easily access the FINAL state here inside interval due to closure
              // So we might need to rely on 'elements' prop if it was up to date, but it's not.
              // We'll skip saving history for intermediate steps to avoid spamming undo stack
              // and save it once at the end? Hard with closure. 
              // We will just let the user save history on next interaction or manually trigger it?
              // Let's rely on setElements functional update to at least get state right.
              return;
          }
          const el = newElementsList[i];
          setElements(prev => {
              const next = { ...prev, [el.id]: el };
              if (socket) socket.emit('element-update', { roomId, element: el });
              return next;
          });
          i++;
      }, 200); 
  };

  // Textarea Change Handler (for Text/Note)
  const handleTextareaChange = (e) => {
      const id = editingId;
      if (!id) return;
      const val = e.target.value;
      
      setElements(prev => {
          const updated = { ...prev[id], text: val };
          if (socket) socket.emit('element-update', { roomId, element: updated });
          return { ...prev, [id]: updated };
      });
  };
  
  // Comment Change Handler
  const handleCommentChange = (e) => {
      const id = expandedCommentId;
      if (!id) return;
      const val = e.target.value;
      
      setElements(prev => {
          const updated = { ...prev[id], text: val };
          if (socket) socket.emit('element-update', { roomId, element: updated });
          return { ...prev, [id]: updated };
      });
  };

  const handleTextareaBlur = () => {
      // If text is empty on blur, delete the element (unless it's a shape/note that allows empty text?)
      // User requested "text should be empty by default". If they leave it empty, we should probably delete it to avoid ghost elements.
      if (editingId && elements[editingId]) {
          const el = elements[editingId];
          if (el.type === 'text' && (!el.text || el.text.trim() === '')) {
              const next = { ...elements };
              delete next[editingId];
              setElements(next);
              saveHistory(next);
              if(socket) socket.emit('element-delete', { roomId, elementId: editingId });
              setEditingId(null);
              return;
          }
      }
      saveHistory(elements);
      setEditingId(null);
  };

  const handleTransformEnd = (e) => {
    const newElements = { ...elements };
    let changed = false;

    selectedIds.forEach(id => {
        const node = stageRef.current.findOne('#' + id);
        if (node) {
            const el = elements[id];
            
            // Get current scale
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();
            
            // Reset node scale to 1 to avoid distortion/stroke scaling
            node.scaleX(1);
            node.scaleY(1);

            // Capture new position and rotation
            let updated = {
                ...el,
                x: node.x(),
                y: node.y(),
                rotation: node.rotation(),
                scaleX: 1, 
                scaleY: 1,
            };

            // Update dimensions based on scale
            if (el.type === 'arrow') {
                 const newPoints = [];
                 for (let i = 0; i < el.points.length; i += 2) {
                     newPoints.push(el.points[i] * scaleX);
                     newPoints.push(el.points[i+1] * scaleY);
                 }
                 updated.points = newPoints;
                 updated.start = null; 
                 updated.end = null;
            } else if (el.type === 'rect' || el.type === 'image' || el.type === 'note') {
                updated.width = Math.max(10, (el.width || 100) * scaleX);
                updated.height = Math.max(10, (el.height || 100) * scaleY);
            } else if (el.type === 'circle' || el.type === 'regular') {
                // For regular shapes, use average scale to maintain regularity
                // (Or max, to grow with the largest drag)
                const avgScale = (Math.abs(scaleX) + Math.abs(scaleY)) / 2;
                updated.radius = Math.max(5, (el.radius || 50) * avgScale);
            } else if (el.type === 'text') {
                 // Text Logic: 
                 // 1. If scaling proportionally (Shift or corner), scale font size
                 // 2. If scaling width only, wrap text (width change)
                 const isProportional = Math.abs(scaleX - scaleY) < 0.1;
                 
                 updated.width = Math.max(20, (el.width || 100) * scaleX);
                 
                 if (isProportional && Math.abs(scaleY - 1) > 0.05) {
                     updated.fontSize = Math.max(8, Math.round((el.fontSize || 20) * scaleY));
                 }
            } else if (el.type === 'line') {
                // Lines are tricky. Usually we just scale points? 
                // Or we keep scale for lines since they are vectors?
                // Keeping scale 1 means we need to multiply all points.
                // Let's multiply points for consistency if possible, or just keep scale for lines.
                // For simplicity/performance on lines with many points, maybe keeping scale is better?
                // But user wants "no distortion". 
                // Let's try to scale points.
                const newPoints = [];
                for (let i = 0; i < el.points.length; i += 2) {
                    newPoints.push(el.points[i] * scaleX);
                    newPoints.push(el.points[i+1] * scaleY);
                }
                updated.points = newPoints;
            }

            newElements[id] = updated;
            changed = true;
            if (socket) socket.emit('element-update', { roomId, element: updated });
        }
    });

    if (changed) {
        setElements(newElements);
        saveHistory(newElements);
    }
  };
  
  const handleDragEnd = (e) => {
    setGuides([]); // Clear guides
    const id = e.target.id();
    
    if (selectedIds.includes(id)) {
        const deltaX = e.target.x() - elements[id].x;
        const deltaY = e.target.y() - elements[id].y;
        
        const newElements = { ...elements };
        
        // Move all selected
        selectedIds.forEach(sId => {
            if (newElements[sId]) {
                if (sId === id) {
                    // Update the dragged one with its new final pos
                    newElements[sId] = {
                        ...newElements[sId],
                        x: e.target.x(),
                        y: e.target.y()
                    };
                } else {
                    // Move others by delta
                    newElements[sId] = {
                        ...newElements[sId],
                        x: newElements[sId].x + deltaX,
                        y: newElements[sId].y + deltaY
                    };
                }
                if (socket) socket.emit('element-update', { roomId, element: newElements[sId] });
            }
        });
        
        setElements(newElements);
        saveHistory(newElements);
    } else {
        const updated = {
            ...elements[id],
            x: e.target.x(),
            y: e.target.y(),
        };
        setElements(prev => ({ ...prev, [id]: updated }));
        saveHistory({ ...elements, [id]: updated });
        if (socket) socket.emit('element-update', { roomId, element: updated });
    }
  };


  // -- Render Helpers --
  const renderElement = (el) => {
    const commonProps = {
        key: el.id,
        id: el.id,
        x: el.x, y: el.y,
        rotation: el.rotation || 0,
        scaleX: el.scaleX || 1,
        scaleY: el.scaleY || 1,
        stroke: el.stroke,
        strokeWidth: el.strokeWidth,
        fill: el.fill,
        draggable: tool === 'select',
        onClick: (e) => handleElementClick(e, el.id),
        onDblClick: (e) => handleElementDblClick(e, el.id),
        onDragMove: handleDragMove,
        onDragEnd: handleDragEnd,
        onTransformEnd: handleTransformEnd,
        onContextMenu: (e) => handleContextMenu(e, el.id),
    };
    
    if (el.type === 'image') {
        return (
            <URLImage 
                {...commonProps}
                src={el.src}
                width={el.width}
                height={el.height}
            />
        );
    }

    if (el.type === 'arrow') {
        // Calculate points based on connections if needed
        let points = el.points || [0,0,0,0];
        
        // If start/end connections exist, dynamically update points
        if (el.start && elements[el.start.id]) {
            const startEl = elements[el.start.id];
            const p = getElementEdgeCenter(startEl, el.start.edge);
            points = [p.x, p.y, points[2], points[3]];
        }
        if (el.end && elements[el.end.id]) {
            const endEl = elements[el.end.id];
            const p = getElementEdgeCenter(endEl, el.end.edge);
            points = [points[0], points[1], p.x, p.y];
        }

        // Validate points to prevent NaN errors
        if (points.some(isNaN)) {
             return null; 
        }

        // Calculate center for text
        const midX = (points[0] + points[2]) / 2;
        const midY = (points[1] + points[3]) / 2;

        return (
            <Group>
                <Arrow 
                    {...commonProps}
                    x={0} y={0} // Arrows should be absolute, not relative to themselves if points are absolute
                    points={points}
                    pointerLength={10}
                    pointerWidth={10}
                    fill={el.fill}
                    stroke={el.stroke}
                    strokeWidth={el.strokeWidth}
                    hitStrokeWidth={20}
                />
                {el.text && renderHTMLText(el.text, {
                    x: midX - 50,
                    y: midY - 10,
                    width: 100,
                    fontSize: el.fontSize || 14,
                    fill: el.textColor || 'black',
                    align: "center",
                    verticalAlign: "top",
                    listening: false
                })}
            </Group>
        );
    }

    if (el.type === 'note') {
        const foldSize = 20;
        return (
            <Group {...commonProps}>
                <Path 
                    data={`M 0 0 L ${el.width} 0 L ${el.width} ${el.height - foldSize} L ${el.width - foldSize} ${el.height} L 0 ${el.height} Z`}
                    fill={el.fill}
                    shadowBlur={5}
                    shadowOpacity={0.2}
                    hitStrokeWidth={0} // Ensure path fill is hit target
                />
                <Path 
                    data={`M ${el.width} ${el.height - foldSize} L ${el.width - foldSize} ${el.height} L ${el.width - foldSize} ${el.height - foldSize} Z`}
                    fill="rgba(0,0,0,0.1)"
                />
                {editingId !== el.id && renderHTMLText(el.text, {
                    x: 0,
                    y: 0,
                    width: el.width,
                    height: el.height,
                    fontSize: el.fontSize || 16,
                    fill: el.textColor || 'black',
                    padding: 10,
                    align: "center",
                    verticalAlign: "middle",
                    listening: false,
                    fontStyle: el.fontStyle || 'normal',
                    textDecoration: el.textDecoration || ''
                })}
            </Group>
        );
    }

    // Comment Element - Recreated: Just the Pin
    if (el.type === 'comment') {
        return (
            <Group 
                {...commonProps} 
                draggable={tool === 'select'}
                onMouseEnter={e => {
                    const container = e.target.getStage().container();
                    container.style.cursor = "pointer";
                }}
                onMouseLeave={e => {
                    const container = e.target.getStage().container();
                    container.style.cursor = tool === 'hand' ? 'grab' : 'default';
                }}
            >
                {/* Pin Head */}
                <Circle 
                    radius={14} 
                    fill="#F59E0B" // Amber-500
                    stroke="#FFF" 
                    strokeWidth={2}
                    shadowBlur={4}
                    shadowOpacity={0.3}
                />
                <Text 
                    text="💬" 
                    fontSize={14} 
                    offsetX={7} 
                    offsetY={7} 
                    listening={false} 
                />
                {/* Pin Point */}
                <Path 
                    data="M 0 14 L -4 24 L 0 28 L 4 24 Z" 
                    fill="#F59E0B" 
                    y={0}
                />
            </Group>
        );
    }
    
    // Independent Text Element
    if (el.type === 'text') {
         if (editingId === el.id) return null; // Hide while editing
         return renderHTMLText(el.text, {
             ...commonProps,
             fontSize: el.fontSize || 20,
             fill: el.fill,
             width: el.width, // Enable wrapping if width is set
             fontStyle: el.fontStyle || 'normal',
             textDecoration: el.textDecoration || ''
         });
    }

    const hasText = el.text && el.text.length > 0;
    
    // Shape Logic
    const shapeNode = (() => {
        const props = hasText ? { 
             ...commonProps, 
             draggable: false, onClick: undefined, onDragEnd: undefined, onTransformEnd: undefined,
             x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1
        } : commonProps;

        switch (el.type) {
            case 'rect': return <Rect {...props} width={el.width} height={el.height} cornerRadius={el.cornerRadius || 0} hitStrokeWidth={10} />;
            case 'circle': return <Circle {...props} radius={el.radius} hitStrokeWidth={10} />;
            case 'regular': return <RegularPolygon {...props} sides={el.sides} radius={el.radius} hitStrokeWidth={10} />;
            case 'line': return <Line {...props} points={el.points} hitStrokeWidth={20} />;
            default: return null;
        }
    })();

    if (hasText) {
        // Calculate text bounds relative to the group
        let textX = 0;
        let textY = 0;
        let textWidth = el.width || 0;
        let textHeight = el.height || 0;

        if (el.type === 'rect') {
            if (textWidth < 0) { textX = textWidth; textWidth = Math.abs(textWidth); }
            if (textHeight < 0) { textY = textHeight; textHeight = Math.abs(textHeight); }
        } else if (el.type === 'circle' || el.type === 'regular') {
            const r = el.radius || 0;
            textX = -r;
            textY = -r;
            textWidth = r * 2;
            textHeight = r * 2;
        }

        return (
            <Group {...commonProps}>
                {shapeNode}
                {editingId !== el.id && (
                    renderHTMLText(el.text, {
                        x: textX,
                        y: textY,
                        width: textWidth,
                        height: textHeight,
                        fontSize: el.fontSize || 16,
                        fill: el.textColor || 'black',
                        align: "center",
                        verticalAlign: "middle",
                        listening: false,
                        fontStyle: el.fontStyle || 'normal',
                        textDecoration: el.textDecoration || ''
                    })
                )}
            </Group>
        );
    }

    return shapeNode;
  };

  // -- Render Anchors Helper --
  const renderAnchors = (el) => {
      if (el.type === 'line' || el.type === 'arrow' || el.type === 'comment') return null;
      
      const anchors = ['top', 'bottom', 'left', 'right'].map(edge => {
          const p = getElementEdgeCenter(el, edge);
          return { ...p, edge };
      });

      return (
          <Group>
              {anchors.map((anchor, i) => (
                  <Circle 
                      key={i}
                      x={anchor.x}
                      y={anchor.y}
                      radius={6}
                      fill="#3b82f6"
                      stroke="white"
                      strokeWidth={2}
                      onMouseDown={(e) => handleAnchorMouseDown(e, el, anchor.edge)}
                      onMouseEnter={e => {
                          const container = e.target.getStage().container();
                          container.style.cursor = "crosshair";
                          e.target.scale({ x: 1.2, y: 1.2 });
                      }}
                      onMouseLeave={e => {
                          const container = e.target.getStage().container();
                          container.style.cursor = "default";
                          e.target.scale({ x: 1, y: 1 });
                      }}
                  />
              ))}
          </Group>
      );
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-50">
      {/* Back Button and Title */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-3">
        <button 
            onClick={() => navigate('/')} 
            className="p-2 bg-white rounded-full shadow hover:bg-gray-100 border border-gray-200"
            title="Back to Dashboard"
        >
            <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold text-gray-800 bg-white/80 px-3 py-1 rounded-lg backdrop-blur-sm shadow-sm border border-gray-200/50">
            {boardName}
        </h1>
      </div>

      <Toolbar 
        currentTool={tool} 
        setTool={setTool} 
        undo={handleUndo} 
        redo={handleRedo}
        currentShape={currentShape}
        setShape={setCurrentShape}
        onUploadImage={handleUploadClick}
      />
      <PropertiesPanel 
        selectedElement={elements[selectedIds[0]]} 
        updateElementStyle={updateElementStyle} 
        fillColor={fillColor} setFillColor={setFillColor}
        strokeColor={strokeColor} setStrokeColor={setStrokeColor}
        strokeWidth={strokeWidth} setStrokeWidth={setStrokeWidth}
        textColor={textColor} setTextColor={setTextColor}
        deleteSelected={handleDeleteSelected}
      />

      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        accept="image/*" 
        onChange={handleFileChange}
      />

      <Stage 
        width={window.innerWidth} 
        height={window.innerHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        ref={stageRef}
        style={{ cursor: tool === 'hand' || isPanning.current ? 'grab' : 'default' }}
      >
        <Layer>
             <Rect
                x={-50000}
                y={-50000}
                width={100000}
                height={100000}
                fillPatternImage={gridPattern}
                fillPatternRepeat="repeat"
                listening={false}
            />
        </Layer>
        
        <Layer>
          {Object.values(elements).map(renderElement)}
          
          {/* Anchors Overlay */}
          {Object.values(elements).map(el => {
              // Show anchors if selected
              if (selectedIds.includes(el.id)) {
                  return <Group key={'anchors-'+el.id}>{renderAnchors(el)}</Group>;
              }
              // Show anchors if being snapped to (hovered during arrow creation)
              if (snapAnchor && snapAnchor.id === el.id) {
                   return <Group key={'snap-anchors-'+el.id}>{renderAnchors(el)}</Group>;
              }
              return null;
          })}

          {/* Selection Box */}
          {selectionBox && (
              <Rect 
                x={selectionBox.x}
                y={selectionBox.y}
                width={selectionBox.width}
                height={selectionBox.height}
                fill="rgba(59, 130, 246, 0.2)"
                stroke="#3b82f6"
                strokeWidth={1}
                listening={false}
              />
          )}
          <Transformer ref={transformerRef} />
          {/* Guides */}
          {guides.map((guide, i) => (
              <Line key={i} points={guide.points} stroke="magenta" strokeWidth={1} dash={[4, 6]} listening={false} />
          ))}
        </Layer>
        
        <Layer>
            {/* Cursors Layer */}
            {Object.values(cursors).map(cursor => (
                <Circle 
                    key={cursor.socketId}
                    x={cursor.x} 
                    y={cursor.y} 
                    radius={5} 
                    fill={cursor.user?.color || 'blue'} 
                    listening={false}
                />
            ))}
            {Object.values(cursors).map(cursor => (
                 <Text
                    key={'label'+cursor.socketId}
                    x={cursor.x + 8}
                    y={cursor.y - 8}
                    text={cursor.user?.name || 'Anon'}
                    fontSize={12}
                    fill="black"
                 />
            ))}
        </Layer>
      </Stage>
      
      {/* Inline Text Editor Overlay */}
      {editingId && elements[editingId] && (
          <InlineTextEditor 
              element={elements[editingId]}
              stage={stageRef.current}
              onUpdate={(val) => {
                  setElements(prev => {
                    const updated = { ...prev[editingId], text: val };
                    if (socket) socket.emit('element-update', { roomId, element: updated });
                    return { ...prev, [editingId]: updated };
                  });
              }}
              onBlur={handleTextareaBlur}
          />
      )}

      {/* Comment Popup Overlay */}
      {expandedCommentId && elements[expandedCommentId] && (() => {
          const el = elements[expandedCommentId];
          const stage = stageRef.current;
          const absPos = {
              x: el.x * stage.scaleX() + stage.x(),
              y: el.y * stage.scaleY() + stage.y()
          };

          return (
              <div 
                className="absolute bg-white rounded-lg shadow-xl border border-gray-200 p-3 flex flex-col gap-2 w-72 z-50 animate-in fade-in zoom-in duration-200"
                style={{
                    top: absPos.y + 35 + 'px', 
                    left: absPos.x - 144 + 'px' 
                }}
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
              >
                  <div className="flex items-center justify-between border-b pb-2 mb-1">
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-100 text-blue-600 p-1.5 rounded-full">
                            <MessageSquare size={14} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-gray-700">{el.author || "Anonymous"}</span>
                            <span className="text-[10px] text-gray-400">{new Date(el.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                          <button onClick={() => deleteComment(el.id)} className="text-gray-400 hover:text-red-500 p-1">
                              <Trash2 size={14} />
                          </button>
                          <button onClick={() => setExpandedCommentId(null)} className="text-gray-400 hover:text-gray-600 p-1">
                              <X size={14} />
                          </button>
                      </div>
                  </div>
                  <textarea 
                    className="w-full h-24 p-2 text-sm text-gray-700 bg-gray-50 rounded border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Write a comment..."
                    value={el.text}
                    onChange={handleCommentChange}
                    autoFocus
                  />
                  <div className="flex justify-end">
                      <button 
                        onClick={() => setExpandedCommentId(null)}
                        className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 font-medium"
                      >
                          Done
                      </button>
                  </div>
              </div>
          );
      })()}

      <div className="absolute bottom-4 left-4 pointer-events-none bg-white/80 p-1 rounded text-xs text-gray-500">
          {(stageScale * 100).toFixed(0)}%
      </div>

      {/* Context Menu */}
      {contextMenu && (
          <div
            className="absolute z-50 bg-white rounded-lg shadow-xl border border-gray-200 py-1 min-w-[160px] animate-in fade-in zoom-in-95 duration-100"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
              <button
                onClick={handleOrganizeText}
                className="w-full text-left px-4 py-2 hover:bg-purple-50 text-sm text-gray-700 hover:text-purple-700 flex items-center gap-2"
              >
                  <Wand2 size={16} />
                  Organize with AI
              </button>
          </div>
      )}

      {/* Generating Overlay */}
      {isGenerating && (
          <div className="absolute inset-0 z-[60] bg-white/20 backdrop-blur-[1px] flex items-center justify-center">
               <div className="bg-white px-6 py-4 rounded-xl shadow-2xl border border-purple-100 flex items-center gap-3 animate-bounce-subtle">
                   <Loader2 size={24} className="text-purple-600 animate-spin" />
                   <div className="flex flex-col">
                       <span className="font-semibold text-gray-800">Organizing thoughts...</span>
                       <span className="text-xs text-gray-500">AI is structuring your text</span>
                        <span className="text-xs text-gray-500">(usually takes 10-30 seconds)</span>
                   </div>
               </div>
          </div>
      )}
    </div>
  );
};

export default Whiteboard;
