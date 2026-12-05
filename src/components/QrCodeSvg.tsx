import React, { useMemo } from 'react';
import { buildQrSvgData } from '../utils/qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 192,
  label = 'QR Code for Operation Zero session entry',
}) => {
  const { total, pathD } = useMemo(() => buildQrSvgData(value), [value]);

  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className="rounded-xl border border-[var(--border-subtle)] bg-white p-1 shadow-sm"
    >
      <rect width={total} height={total} rx={2} fill="#FFFFFF" />
      <path d={pathD} fill="#080D1B" />
    </svg>
  );
};
