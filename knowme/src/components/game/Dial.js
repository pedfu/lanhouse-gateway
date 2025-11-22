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
        
        // Angle is -180 (left) to 0 (right) usually for upper semicircle in canvas coords?
        // Math.atan2(y,x):
        // Left (-1, 0) -> 180 or -180
        // Top (0, -1) -> -90
        // Right (1, 0) -> 0
        
        // We want 0-100 mapped to Left-Right.
        // Left should be 0 value. Right should be 100 value.
        // Left is 180 deg. Right is 0 deg.
        
        // Convert atan2 result to 0-180 range
        // Atan2 returns -180 to 180.
        // Top half is negative Y, so angle is -180 to 0.
        
        let displayAngle;
        if (angle < 0) displayAngle = -angle; // 0 (right) to 180 (left)
        else displayAngle = 0; // Clamp bottom half
        
        // If angle is > 0 (bottom half), we clamp to 0 or 180 based on x
        if (angle > 0) {
            displayAngle = dx < 0 ? 180 : 0;
        }

        // Map Angle (0-180) to Value (100-0)
        // Angle 180 (Left) -> Val 0
        // Angle 0 (Right) -> Val 100
        // Val = (180 - Angle) / 180 * 100
        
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

        // Zones widths (total width in value units)
        // 4pts: +/- 2 -> width 4
        // 3pts: +/- 5 -> width 10
        // 2pts: +/- 10 -> width 20
        
        // We draw from back to front (largest to smallest)
        const zones = [
            { width: 20, color: "#fcd34d", pts: 2 }, // Yellow-300
            { width: 10, color: "#f97316", pts: 3 }, // Orange-500
            { width: 4, color: "#ef4444", pts: 4 }   // Red-500
        ];

        return zones.map((zone, idx) => {
            // Calculate start and end angles
            const startVal = targetPosition - (zone.width / 2);
            const endVal = targetPosition + (zone.width / 2);
            
            // Clamp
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

            return <path key={idx} d={d} fill={zone.color} stroke="none" />;
        });
    };

    return (
        <div className="relative w-full max-w-[400px] mx-auto aspect-[2/1.2] select-none touch-none">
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
                    fill="#e5e7eb" 
                    stroke="#9ca3af" 
                    strokeWidth="2"
                />
                
                {/* Score Zones */}
                {renderScoreZones()}
                
                {/* Ticks */}
                {[0, 25, 50, 75, 100].map(v => {
                     const pos = polarToCartesian(centerX, centerY, 170, valueToAngle(v));
                     return <text key={v} x={pos.x} y={pos.y} textAnchor="middle" className="text-xs fill-gray-500 font-bold">{v}%</text>;
                })}

                {/* User Needle */}
                {userGuess !== undefined && (
                    <g transform={`rotate(${valueToAngle(userGuess) - 90}, ${centerX}, ${centerY})`}>
                         {/* Needle Line */}
                        <line 
                            x1={centerX} y1={centerY} 
                            x2={centerX} y2={centerY - radius - 20} 
                            stroke="#dc2626" 
                            strokeWidth="4" 
                            strokeLinecap="round"
                        />
                        {/* Needle Head */}
                        <circle cx={centerX} cy={centerY - radius - 20} r="6" fill="#dc2626" />
                    </g>
                )}
                
                {/* Other Players Needles (Ghosted/Smaller) */}
                {Object.entries(guesses).map(([pid, val]) => {
                     // Don't show user's own guess again if handled above
                     // But here guesses usually contains everyone.
                     // If Reveal phase, show all. If Guessing phase, maybe hide others?
                     // Usually in Wavelength you DON'T see others' guesses until reveal.
                     // BUT prompt says: "Após confirmar, a frase... visible a todos... outros jogadores vão pegar uma roleta... Após jogadores confirmarem (todos), as escolhas são reveladas"
                     // So during guessing, you don't see others.
                     // The parent component controls what is passed in `guesses`.
                     return (
                        <g key={pid} transform={`rotate(${valueToAngle(val) - 90}, ${centerX}, ${centerY})`} opacity="0.6">
                            <line 
                                x1={centerX} y1={centerY} 
                                x2={centerX} y2={centerY - radius - 10} 
                                stroke="#3b82f6" 
                                strokeWidth="2" 
                                strokeDasharray="4"
                            />
                        </g>
                     );
                })}
                
                {/* Pivot */}
                <circle cx={centerX} cy={centerY} r="10" fill="#374151" />
            </svg>
        </div>
    );
};

export default Dial;

