import React, { useState, useRef, useEffect } from 'react';

const Dial = ({ 
    targetPosition, // 0-100 (hidden if null)
    userGuess, // 0-100 (controlled by user)
    onGuessChange, // callback(val)
    isInteractive = false,
    showTarget = false, // Reveal phase
    guesses = {}, // Other players' guesses { id: val }
    players = [] // Player data to get avatars/colors
}) => {
    const svgRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const valueToAngle = (val) => 180 - (val / 100) * 180;
    
    // Polar to Cartesian
    const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
        const angleInRadians = (angleInDegrees - 180) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    };

    const handleMouseDown = (e) => {
        if (!isInteractive) return;
        setIsDragging(true);
        handleMouseMove(e);
    };

    const handleMouseMove = (e) => {
        if (!isDragging && e.type !== 'mousedown') return;
        if (!svgRef.current) return;

        const rect = svgRef.current.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height - 20; // Baseline adjustment
        
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        const dx = clientX - rect.left - centerX;
        const dy = clientY - rect.top - centerY; // dy should be negative (above baseline)
        
        let angle = Math.atan2(dy, dx) * 180 / Math.PI;
        
        let displayAngle;
        if (angle < 0) displayAngle = -angle; // 0 (right) to 180 (left)
        else displayAngle = 0; // Clamp bottom half
        
        // If angle is > 0 (bottom half), we clamp to 0 or 180 based on x
        if (angle > 0) {
            displayAngle = dx < 0 ? 180 : 0;
        }

        // Map Angle (0-180) to Value (100-0)
        const newVal = Math.round(((180 - displayAngle) / 180) * 100);
        onGuessChange(Math.max(0, Math.min(100, newVal)));
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            window.addEventListener('touchmove', handleMouseMove);
            window.addEventListener('touchend', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleMouseMove);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, [isDragging]);

    const radius = 150;
    const centerX = 200;
    const centerY = 200;

    // Draw Score Zones (if showTarget)
    const renderScoreZones = () => {
        if (!showTarget || targetPosition === undefined || targetPosition === null) return null;

        // We draw from back to front (largest to smallest)
        const zones = [
            { width: 20, color: "#a855f7", pts: 2 }, // Purple-500
            { width: 10, color: "#06b6d4", pts: 3 }, // Cyan-500
            { width: 4, color: "#f43f5e", pts: 4 }   // Rose-500
        ];

        return zones.map((zone, idx) => {
            const startVal = targetPosition - (zone.width / 2);
            const endVal = targetPosition + (zone.width / 2);
            
            const startAngle = valueToAngle(Math.max(0, startVal));
            const endAngle = valueToAngle(Math.min(100, endVal));

            const start = polarToCartesian(centerX, centerY, radius, startAngle);
            const end = polarToCartesian(centerX, centerY, radius, endAngle);

            const largeArcFlag = (startAngle - endAngle) <= 180 ? "0" : "1";

            const d = [
                "M", centerX, centerY,
                "L", start.x, start.y,
                "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
                "L", centerX, centerY
            ].join(" ");

            return <path key={idx} d={d} fill={zone.color} stroke="none" opacity="1" />;
        });
    };

    return (
        <div className="relative w-full max-w-[400px] mx-auto aspect-[2/1.2] select-none touch-none filter drop-shadow-xl">
            <svg 
                ref={svgRef}
                viewBox="0 0 400 220" 
                className="w-full h-full overflow-visible"
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
                style={{ cursor: isInteractive ? 'grab' : 'default' }}
            >
                {/* Background Semicircle */}
                <path 
                    d="M 40 200 A 160 160 0 0 1 360 200" 
                    fill="#f8fafc" // Slate-50
                    stroke="#e2e8f0" // Slate-200
                    strokeWidth="4"
                />
                
                {/* Score Zones */}
                {renderScoreZones()}
                
                {/* Ticks */}
                {[0, 25, 50, 75, 100].map(v => {
                     const pos = polarToCartesian(centerX, centerY, 170, valueToAngle(v));
                     return <text key={v} x={pos.x} y={pos.y} textAnchor="middle" className="text-xs fill-slate-400 font-bold">{v}%</text>;
                })}

                {/* User Needle */}
                {userGuess !== undefined && (
                    <g transform={`rotate(${valueToAngle(userGuess) - 90}, ${centerX}, ${centerY})`}>
                         {/* Needle Line */}
                        <line 
                            x1={centerX} y1={centerY} 
                            x2={centerX} y2={centerY - radius - 20} 
                            stroke="#db2777" // Pink-600
                            strokeWidth="6" 
                            strokeLinecap="round"
                            className="filter drop-shadow-[0_0_3px_rgba(219,39,119,0.5)]"
                        />
                        {/* Needle Head */}
                        <circle cx={centerX} cy={centerY - radius - 20} r="8" fill="#db2777" />
                    </g>
                )}
                
                {/* Other Players Needles (Ghosted/Smaller) */}
                {Object.entries(guesses).map(([pid, val]) => {
                     return (
                        <g key={pid} transform={`rotate(${valueToAngle(val) - 90}, ${centerX}, ${centerY})`} opacity="0.6">
                            <line 
                                x1={centerX} y1={centerY} 
                                x2={centerX} y2={centerY - radius - 10} 
                                stroke="#94a3b8" // Slate-400
                                strokeWidth="3" 
                                strokeDasharray="4"
                            />
                        </g>
                     );
                })}
                
                {/* Pivot */}
                <circle cx={centerX} cy={centerY} r="16" fill="#ffffff" stroke="#e2e8f0" strokeWidth="4" />
                <circle cx={centerX} cy={centerY} r="6" fill="#cbd5e1" />
            </svg>
        </div>
    );
};

export default Dial;
