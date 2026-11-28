import { StrokeTool } from '../types/chalk';

const cursorCache = new Map<string, string>();

const SAFE_HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function normalizeColor(color: string): string {
  const trimmed = color.trim();
  return SAFE_HEX_PATTERN.test(trimmed) ? trimmed : '#69DB7C';
}

/**
 * Builds a 32x32 SVG cursor for a colored chalk stick (tip at bottom-left, hotspot 4 28),
 * a chalkboard felt eraser (hotspot 16 16), or a laser pointer (hotspot 16 16).
 */
export function getChalkCursorSvg(color: string, tool: StrokeTool = 'pen'): string {
  const safeColor = normalizeColor(color);

  if (tool === 'eraser') {
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">',
      '  <g transform="rotate(-35 16 16)">',
      '    <rect x="6" y="10" width="20" height="12" rx="2.5" fill="#0B120E" stroke="#0B120E" stroke-width="2.4" stroke-linejoin="round"/>',
      '    <rect x="6" y="10" width="20" height="6.5" rx="2" fill="#A1887F"/>',
      '    <rect x="7" y="10.8" width="18" height="2" rx="1" fill="#FFFFFF" fill-opacity="0.32"/>',
      '    <rect x="6" y="15.5" width="20" height="6.5" rx="1.5" fill="#E3E3E3"/>',
      '    <rect x="6" y="19.5" width="20" height="2.5" rx="1" fill="#9AA0A6"/>',
      '    <line x1="6" y1="15.5" x2="26" y2="15.5" stroke="#0B120E" stroke-width="0.9" stroke-opacity="0.45"/>',
      '  </g>',
      '</svg>',
    ].join('');
  }

  if (tool === 'laser') {
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">',
      '  <circle cx="16" cy="16" r="10" fill="#69DB7C" fill-opacity="0.22" stroke="#69DB7C" stroke-opacity="0.6" stroke-width="1"/>',
      '  <circle cx="16" cy="16" r="5" fill="#059669" stroke="#0B120E" stroke-width="1.2"/>',
      '  <circle cx="16" cy="16" r="2.2" fill="#FFFFFF"/>',
      '</svg>',
    ].join('');
  }

  const isHighlighter = tool === 'highlighter';
  const bodyOpacity = isHighlighter ? '0.88' : '1';

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">',
    '  <g transform="rotate(-45 16 16)">',
    // Dark outer halo so the chalk stays crisp on both dark slate and matching bright strokes
    '    <path d="M0.5 16 L4.5 12.2 L27.2 12.2 A2.2 3.8 0 0 1 27.2 19.8 L4.5 19.8 Z" fill="#0B120E" stroke="#0B120E" stroke-width="2.4" stroke-linejoin="round"/>',
    // Main colored chalk body
    `    <path d="M0.5 16 L4.5 12.2 L27.2 12.2 A2.2 3.8 0 0 1 27.2 19.8 L4.5 19.8 Z" fill="${safeColor}" fill-opacity="${bodyOpacity}"/>`,
    // Cylindrical top highlight
    '    <path d="M4.2 13.0 L26.5 13.0 L26.5 14.9 L3.2 14.9 Z" fill="#FFFFFF" fill-opacity="0.38"/>',
    // Cylindrical bottom shade
    '    <path d="M3.2 17.3 L26.5 17.3 L26.5 19.3 L4.5 19.3 Z" fill="#000000" fill-opacity="0.22"/>',
    // Subtle chalk bevel line near tip
    '    <line x1="4.8" y1="12.5" x2="4.8" y2="19.5" stroke="#000000" stroke-opacity="0.16" stroke-width="0.7"/>',
    // Subtle paper sleeve / chalk band detail near back
    '    <rect x="17.5" y="12.2" width="4.5" height="7.6" fill="#000000" fill-opacity="0.14"/>',
    '    <line x1="17.5" y1="12.2" x2="17.5" y2="19.8" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="0.6"/>',
    '    <line x1="22.0" y1="12.2" x2="22.0" y2="19.8" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="0.6"/>',
    // Cylindrical chalk butt end-cap
    '    <ellipse cx="27.2" cy="16" rx="1.6" ry="3.7" fill="#FFFFFF" fill-opacity="0.28" stroke="#000000" stroke-opacity="0.25" stroke-width="0.6"/>',
    // Chalk dust speckles near the writing tip
    `    <circle cx="2.6" cy="14.5" r="0.6" fill="#FFFFFF" fill-opacity="0.65"/>`,
    `    <circle cx="1.6" cy="16.1" r="0.55" fill="${safeColor}"/>`,
    '  </g>',
    '</svg>',
  ].join('');
}

/**
 * Returns a memoized CSS `cursor` value for the interactive vector canvas.
 */
export function getCanvasCursor(
  interactive: boolean,
  tool: StrokeTool,
  color: string
): string {
  if (!interactive) return 'default';

  const safeColor = normalizeColor(color);
  const cacheKey = tool === 'eraser' || tool === 'laser' ? tool : `${tool}:${safeColor}`;
  const cached = cursorCache.get(cacheKey);
  if (cached) return cached;

  const svg = getChalkCursorSvg(safeColor, tool);
  const encoded = encodeURIComponent(svg);
  const hotspot = tool === 'eraser' || tool === 'laser' ? '16 16' : '4 28';
  const cursorValue = `url("data:image/svg+xml,${encoded}") ${hotspot}, crosshair`;

  cursorCache.set(cacheKey, cursorValue);
  return cursorValue;
}
