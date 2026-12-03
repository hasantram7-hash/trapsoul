import React, { useState, useRef, useEffect } from 'react';
import { LevelData, TileBlock, TrapInstance, TrapType } from '../types/game';
import { encodeLevelCode, decodeLevelCode } from '../levels/levelData';
import { retroAudio } from '../audio/retroAudio';
import { X, Play, Copy, Download, Trash2, Check } from 'lucide-react';

interface Props {
  onTestPlay: (level: LevelData) => void;
  onClose: () => void;
  lang: 'en' | 'hi';
}

type ToolType =
  | 'block'
  | 'spike'
  | 'rising_spike'
  | 'falling_spike'
  | 'crumbling_floor'
  | 'invisible_block'
  | 'gravity_flip'
  | 'fake_door'
  | 'player_start'
  | 'exit_door'
  | 'eraser';

export const LevelEditorModal: React.FC<Props> = ({ onTestPlay, onClose, lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedTool, setSelectedTool] = useState<ToolType>('block');
  const [levelName, setLevelName] = useState('My Troll Trap');
  const [copiedCode, setCopiedCode] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState('');

  // Grid dimensions: 25 cols x 15 rows (32px per tile = 800 x 480)
  const COLS = 25;
  const ROWS = 15;
  const TILE_SIZE = 32;

  const [playerStart, setPlayerStart] = useState({ x: 64, y: 384 });
  const [exitDoor, setExitDoor] = useState({ x: 704, y: 368 });
  const [blocks, setBlocks] = useState<TileBlock[]>([
    // Default borders
    { x: 0, y: 0, w: 800, h: 32, type: 'brick' },
    { x: 0, y: 448, w: 800, h: 32, type: 'ground' },
    { x: 0, y: 0, w: 32, h: 480, type: 'brick' },
    { x: 768, y: 0, w: 32, h: 480, type: 'brick' },
  ]);
  const [traps, setTraps] = useState<TrapInstance[]>([]);
  const [isMouseDown, setIsMouseDown] = useState(false);

  // Redraw canvas on state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#140804';
    ctx.fillRect(0, 0, 800, 480);

    // Draw Grid
    ctx.strokeStyle = '#2c1208';
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * TILE_SIZE, 0);
      ctx.lineTo(c * TILE_SIZE, 480);
      ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * TILE_SIZE);
      ctx.lineTo(800, r * TILE_SIZE);
      ctx.stroke();
    }

    // Draw Blocks
    for (const b of blocks) {
      ctx.fillStyle = '#421a0d';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#632512';
      ctx.strokeRect(b.x, b.y, b.w, b.h);
    }

    // Draw Traps
    for (const t of traps) {
      if (t.type === 'spike') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(t.x, t.y + t.h);
        ctx.lineTo(t.x + t.w / 2, t.y);
        ctx.lineTo(t.x + t.w, t.y + t.h);
        ctx.fill();
      } else if (t.type === 'rising_spike') {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.fillStyle = '#fff';
        ctx.font = '10px Silkscreen';
        ctx.fillText('▲', t.x + 10, t.y + 20);
      } else if (t.type === 'falling_spike') {
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + t.w, t.y);
        ctx.lineTo(t.x + t.w / 2, t.y + t.h);
        ctx.fill();
      } else if (t.type === 'crumbling_floor') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.fillStyle = '#d97706';
        ctx.font = '9px Silkscreen';
        ctx.fillText('CRUMB', t.x + 2, t.y + 18);
      } else if (t.type === 'invisible_block') {
        ctx.strokeStyle = '#f59e0b';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(t.x, t.y, t.w, t.h);
        ctx.setLineDash([]);
        ctx.fillStyle = '#fbbf24';
        ctx.font = '10px Silkscreen';
        ctx.fillText('?', t.x + 12, t.y + 20);
      } else if (t.type === 'gravity_flip') {
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.fillStyle = '#ede9fe';
        ctx.font = '10px Silkscreen';
        ctx.fillText('↕', t.x + 12, t.y + 20);
      } else if (t.type === 'fake_door') {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.fillStyle = '#fecaca';
        ctx.font = '9px Silkscreen';
        ctx.fillText('FAKE', t.x + 4, t.y + 20);
      }
    }

    // Draw Exit Door
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(exitDoor.x + 16, exitDoor.y + 16, 16, Math.PI, 0);
    ctx.lineTo(exitDoor.x + 32, exitDoor.y + 44);
    ctx.lineTo(exitDoor.x, exitDoor.y + 44);
    ctx.fill();
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '10px Silkscreen';
    ctx.fillText('EXIT', exitDoor.x + 4, exitDoor.y + 30);

    // Draw Player Start
    ctx.fillStyle = '#e06c27';
    ctx.fillRect(playerStart.x + 4, playerStart.y + 6, 20, 26);
    ctx.fillStyle = '#ffdf6d';
    ctx.fillRect(playerStart.x + 12, playerStart.y + 10, 4, 4);
    ctx.fillStyle = '#fed7aa';
    ctx.font = '9px Silkscreen';
    ctx.fillText('START', playerStart.x - 2, playerStart.y - 4);
  }, [blocks, traps, playerStart, exitDoor]);

  const handleCanvasAction = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 800 / rect.width;
    const scaleY = 480 / rect.height;

    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    const gridX = Math.floor(clickX / TILE_SIZE) * TILE_SIZE;
    const gridY = Math.floor(clickY / TILE_SIZE) * TILE_SIZE;

    // Apply Tool
    if (selectedTool === 'player_start') {
      setPlayerStart({ x: gridX, y: gridY });
      retroAudio.playClick();
      return;
    }
    if (selectedTool === 'exit_door') {
      setExitDoor({ x: gridX, y: gridY });
      retroAudio.playClick();
      return;
    }

    // Remove any existing object on this cell
    setBlocks((prev) => prev.filter((b) => !(b.x === gridX && b.y === gridY)));
    setTraps((prev) => prev.filter((t) => !(t.x === gridX && t.y === gridY)));

    if (selectedTool === 'eraser') {
      retroAudio.playClick();
      return;
    }

    if (selectedTool === 'block') {
      setBlocks((prev) => [...prev, { x: gridX, y: gridY, w: TILE_SIZE, h: TILE_SIZE, type: 'ground' }]);
      retroAudio.playClick();
    } else {
      // It's a trap
      const trapType: TrapType = selectedTool as TrapType;
      const newTrap: TrapInstance = {
        id: `custom_${trapType}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        type: trapType,
        x: gridX,
        y: gridY,
        w: TILE_SIZE,
        h: TILE_SIZE,
        initialX: gridX,
        initialY: gridY,
        speed: 300,
      };
      if (trapType === 'invisible_block') {
        // Invisible blocks also act as solid blocks
        setBlocks((prev) => [...prev, { x: gridX, y: gridY, w: TILE_SIZE, h: TILE_SIZE, type: 'brick' }]);
      }
      setTraps((prev) => [...prev, newTrap]);
      retroAudio.playClick();
    }
  };

  const getCustomLevelData = (): LevelData => {
    return {
      id: `custom_${Date.now()}`,
      world: 99,
      levelNumber: 1,
      name: levelName || 'Custom Troll Chamber',
      nameHi: levelName || 'कस्टम ट्रोल स्तर',
      theme: 'crypt',
      width: 800,
      height: 480,
      playerStart,
      exitDoor,
      blocks,
      traps,
      parTime: 15,
    };
  };

  const handleCopyCode = () => {
    const lvl = getCustomLevelData();
    const code = encodeLevelCode(lvl);
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(true);
      retroAudio.playDoorEnter();
      setTimeout(() => setCopiedCode(false), 2500);
    });
  };

  const handleImportCode = () => {
    setImportError('');
    if (!importInput.trim()) return;
    const decoded = decodeLevelCode(importInput.trim());
    if (decoded) {
      setBlocks(decoded.blocks || []);
      setTraps(decoded.traps || []);
      if (decoded.playerStart) setPlayerStart(decoded.playerStart);
      if (decoded.exitDoor) setExitDoor(decoded.exitDoor);
      if (decoded.name) setLevelName(decoded.name);
      retroAudio.playDoorEnter();
      setImportInput('');
    } else {
      setImportError(lang === 'hi' ? 'अमान्य स्तर कोड!' : 'Invalid Level Code!');
      retroAudio.playDeath();
    }
  };

  const handleClearAll = () => {
    if (window.confirm(lang === 'hi' ? 'क्या आप पूरा स्तर साफ़ करना चाहते हैं?' : 'Clear all custom blocks & traps?')) {
      setBlocks([
        { x: 0, y: 0, w: 800, h: 32, type: 'brick' },
        { x: 0, y: 448, w: 800, h: 32, type: 'ground' },
        { x: 0, y: 0, w: 32, h: 480, type: 'brick' },
        { x: 768, y: 0, w: 32, h: 480, type: 'brick' },
      ]);
      setTraps([]);
      retroAudio.playDeath();
    }
  };

  const tools: { id: ToolType; labelEn: string; labelHi: string; color: string }[] = [
    { id: 'block', labelEn: 'Solid Block', labelHi: 'ठोस ब्लॉक', color: 'bg-amber-800' },
    { id: 'spike', labelEn: 'Spike', labelHi: 'कांटा', color: 'bg-red-600' },
    { id: 'rising_spike', labelEn: 'Rising Spike', labelHi: 'उगता कांटा', color: 'bg-orange-600' },
    { id: 'falling_spike', labelEn: 'Ceiling Spike', labelHi: 'गिरता कांटा', color: 'bg-yellow-600' },
    { id: 'crumbling_floor', labelEn: 'Crumbling', labelHi: 'टूटती ज़मीन', color: 'bg-amber-950' },
    { id: 'invisible_block', labelEn: 'Invis Block', labelHi: 'अदृश्य ब्लॉक', color: 'bg-amber-400 text-black' },
    { id: 'gravity_flip', labelEn: 'Gravity Flip', labelHi: 'उलटी ग्रेविटी', color: 'bg-purple-700' },
    { id: 'fake_door', labelEn: 'Fake Door', labelHi: 'नकली दरवाज़ा', color: 'bg-rose-900' },
    { id: 'player_start', labelEn: 'Spawn', labelHi: 'शुरुआत', color: 'bg-orange-500' },
    { id: 'exit_door', labelEn: 'Exit Door', labelHi: 'निकास', color: 'bg-emerald-600' },
    { id: 'eraser', labelEn: 'Eraser', labelHi: 'मिटाएं', color: 'bg-stone-700' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-5xl bg-[#190a05] border-2 border-amber-600 rounded-2xl shadow-[0_0_40px_rgba(245,158,11,0.3)] overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-amber-900 bg-[#250f07]">
          <div className="flex items-center gap-3">
            <h2 className="text-base sm:text-lg font-bold font-['Press_Start_2P'] text-amber-400">
              {lang === 'hi' ? 'लेवल एडिटर' : 'TROLL LEVEL EDITOR'}
            </h2>
            <input
              type="text"
              value={levelName}
              onChange={(e) => setLevelName(e.target.value)}
              className="bg-[#140804] border border-amber-800 text-amber-200 px-2 py-1 rounded text-xs font-['Silkscreen'] focus:outline-none focus:border-amber-400"
              placeholder="Level Name"
            />
          </div>
          <button
            onClick={() => {
              retroAudio.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-red-950 hover:bg-red-800 text-amber-200 border border-red-700 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2 p-3 bg-[#130703] border-b border-amber-950 overflow-x-auto scrollbar-none">
          {tools.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                retroAudio.playClick();
                setSelectedTool(t.id);
              }}
              className={`px-2.5 py-1.5 rounded text-xs font-['Silkscreen'] transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                selectedTool === t.id
                  ? 'ring-2 ring-amber-300 font-bold scale-105 shadow-md ' + t.color
                  : 'opacity-70 hover:opacity-100 ' + t.color
              }`}
            >
              <span>{lang === 'hi' ? t.labelHi : t.labelEn}</span>
            </button>
          ))}

          <button
            onClick={handleClearAll}
            className="ml-auto px-2 py-1.5 rounded bg-red-900/60 hover:bg-red-800 text-red-200 text-xs font-['Silkscreen'] flex items-center gap-1 cursor-pointer"
          >
            <Trash2 size={13} />
            <span>{lang === 'hi' ? 'साफ़ करें' : 'Clear'}</span>
          </button>
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 p-4 bg-[#0d0402] flex items-center justify-center overflow-auto">
          <div className="relative border-2 border-amber-700/80 rounded shadow-xl overflow-hidden">
            <canvas
              ref={canvasRef}
              width={800}
              height={480}
              onMouseDown={(e) => {
                setIsMouseDown(true);
                handleCanvasAction(e);
              }}
              onMouseUp={() => setIsMouseDown(false)}
              onMouseMove={(e) => {
                if (isMouseDown && selectedTool !== 'player_start' && selectedTool !== 'exit_door') {
                  handleCanvasAction(e);
                }
              }}
              className="w-full max-w-[800px] aspect-[800/480] cursor-crosshair block"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#170a05] border-t border-amber-950 flex flex-wrap items-center justify-between gap-3 text-xs font-['Silkscreen']">
          {/* Import Level Code */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={importInput}
              onChange={(e) => setImportInput(e.target.value)}
              placeholder="Paste TSL- code here"
              className="bg-[#120603] border border-amber-800/80 text-amber-200 px-3 py-1.5 rounded text-xs focus:outline-none focus:border-amber-400 w-44"
            />
            <button
              onClick={handleImportCode}
              className="px-3 py-1.5 rounded bg-amber-800 hover:bg-amber-700 text-amber-100 cursor-pointer flex items-center gap-1"
            >
              <Download size={13} />
              <span>{lang === 'hi' ? 'लोड कोड' : 'Load'}</span>
            </button>
            {importError && <span className="text-red-400">{importError}</span>}
          </div>

          <div className="flex items-center gap-2">
            {/* Share / Copy code */}
            <button
              onClick={handleCopyCode}
              className="px-3 py-1.5 rounded bg-orange-700 hover:bg-orange-600 text-amber-100 cursor-pointer flex items-center gap-1.5"
            >
              {copiedCode ? <Check size={14} className="text-green-300" /> : <Copy size={13} />}
              <span>{copiedCode ? (lang === 'hi' ? 'कोड कॉपी हो गया!' : 'Code Copied!') : (lang === 'hi' ? 'शेयर कोड' : 'Share Code')}</span>
            </button>

            {/* Test Play */}
            <button
              onClick={() => {
                retroAudio.playDoorEnter();
                onTestPlay(getCustomLevelData());
              }}
              className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold cursor-pointer flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.4)]"
            >
              <Play size={14} className="fill-black" />
              <span>{lang === 'hi' ? 'टेस्ट खेलें' : 'TEST PLAY'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
