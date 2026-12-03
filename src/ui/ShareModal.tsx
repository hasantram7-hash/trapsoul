import React, { useRef, useEffect, useState } from 'react';
import { LevelData } from '../types/game';
import { retroAudio } from '../audio/retroAudio';
import { X, Download, Share2, Check, Copy } from 'lucide-react';

interface Props {
  level: LevelData;
  deathCount: number;
  totalDeaths: number;
  trollQuote: string;
  lang: 'en' | 'hi';
  onClose: () => void;
}

export const ShareModal: React.FC<Props> = ({
  level,
  deathCount,
  totalDeaths,
  trollQuote,
  lang,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw high-res 16-bit troll meme share card (600 x 400)
    ctx.fillStyle = '#160804';
    ctx.fillRect(0, 0, 600, 400);

    // Glowing border
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 588, 388);

    // Inner frame
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 572, 372);

    // Header Title
    ctx.fillStyle = '#facc15';
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TRAPSOUL: R.I.P.', 300, 60);

    // Subtitle
    ctx.fillStyle = '#fdba74';
    ctx.font = '14px Silkscreen, sans-serif';
    ctx.fillText(`CHAMBER: ${level.name.toUpperCase()}`, 300, 95);

    // Tombstone Graphic
    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.arc(300, 150, 40, Math.PI, 0);
    ctx.lineTo(340, 210);
    ctx.lineTo(260, 210);
    ctx.closePath();
    ctx.fill();

    // Cross on tombstone
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(296, 130, 8, 40);
    ctx.fillRect(285, 142, 30, 8);

    // Death Stats
    ctx.fillStyle = '#ef4444';
    ctx.font = '16px "Press Start 2P", monospace';
    ctx.fillText(`DEATH #${totalDeaths}`, 300, 248);

    ctx.fillStyle = '#fef08a';
    ctx.font = '12px Silkscreen, sans-serif';
    ctx.fillText(`(${deathCount} Deaths on this Chamber)`, 300, 275);

    // Troll Quote Box
    ctx.fillStyle = '#261008';
    ctx.fillRect(40, 295, 520, 50);
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 1;
    ctx.strokeRect(40, 295, 520, 50);

    ctx.fillStyle = '#ffedd5';
    ctx.font = '13px Silkscreen, sans-serif';
    ctx.fillText(`"${trollQuote}"`, 300, 325);

    // Hashtags
    ctx.fillStyle = '#ea580c';
    ctx.font = '11px Silkscreen, sans-serif';
    ctx.fillText('#TRAPSOUL  #TrollGame  #RageGame  #IndieDev', 300, 372);

    // Create image URL
    try {
      const url = canvas.toDataURL('image/png');
      setDownloadUrl(url);
    } catch (e) {
      console.warn('Canvas export error', e);
    }
  }, [level, deathCount, totalDeaths, trollQuote]);

  const handleCopyLink = () => {
    const text = `💀 I just died ${totalDeaths} times in TRAPSOUL! "${trollQuote}" Can you survive? #TRAPSOUL`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      retroAudio.playDoorEnter();
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 select-none">
      <div className="relative w-full max-w-xl bg-[#190b06] border-2 border-amber-600 rounded-2xl shadow-[0_0_35px_rgba(234,88,12,0.3)] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900 bg-[#261008]">
          <div className="flex items-center gap-2">
            <Share2 className="text-amber-400" size={18} />
            <h2 className="text-sm sm:text-base font-bold font-['Press_Start_2P'] text-amber-400">
              {lang === 'hi' ? 'ट्रोल डेथ कार्ड शेयर करें' : 'SHARE DEATH CARD'}
            </h2>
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

        {/* Card Preview */}
        <div className="p-6 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            width={600}
            height={400}
            className="w-full max-w-[480px] rounded-lg shadow-2xl border border-amber-800"
          />

          {/* Action buttons */}
          <div className="flex gap-4 mt-6 w-full max-w-[480px]">
            {downloadUrl && (
              <a
                href={downloadUrl}
                download={`trapsoul-death-${totalDeaths}.png`}
                onClick={() => retroAudio.playClick()}
                className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-bold font-['Silkscreen'] text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
              >
                <Download size={16} />
                <span>{lang === 'hi' ? 'फोटो डाउनलोड करें' : 'DOWNLOAD CARD'}</span>
              </a>
            )}
            <button
              onClick={handleCopyLink}
              className="flex-1 py-3 rounded-xl bg-[#351509] hover:bg-[#481c0c] text-amber-200 border border-amber-700 font-['Silkscreen'] text-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
              <span>{copied ? (lang === 'hi' ? 'कॉपी हो गया!' : 'COPIED!') : (lang === 'hi' ? 'टेक्स्ट कॉपी करें' : 'COPY MEME TEXT')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
