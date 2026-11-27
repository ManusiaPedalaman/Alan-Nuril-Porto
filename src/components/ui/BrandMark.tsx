'use client';

import React, { useState } from 'react';
import { GlitchIcon } from '@/components/ui/GlitchIcon';

export type BrandVariant =
  | 'logo' // logo.svg -> logo2.svg
  | 'wordmark' // nama-singkat.svg -> nama-singkat2.svg
  | 'horizontal' // logoxnama-singkat.svg -> logoxnama-singkat1.svg
  | 'stacked'; // logoxnama-singkat2.svg -> logoxnama-singkat3.svg

export type BrandTone = 'mono' | 'accent' | 'white' | 'dark';

interface BrandMarkProps {
  variant: BrandVariant;
  tone?: BrandTone;
  hoverAccent?: boolean;
  glitch?: boolean;
  height?: number | string;
  width?: number | string;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

export function BrandMark({
  variant,
  tone = 'mono',
  hoverAccent = false,
  glitch = true,
  height,
  width,
  className,
  style,
  ariaLabel = 'ANDM',
}: BrandMarkProps) {
  const [hovered, setHovered] = useState(false);

  const activeTone: BrandTone = hoverAccent && hovered ? 'accent' : tone;

  const secondaryFill =
    activeTone === 'accent'
      ? '#FE5631'
      : activeTone === 'white'
      ? '#FFFFFF'
      : activeTone === 'dark'
      ? '#111114'
      : '#4B4B4B';

  const outlineStroke = activeTone === 'accent' ? '#4B4B4B' : '#000000';
  const wordStroke = activeTone === 'accent' ? '#4B4B4B' : 'none';
  const transitionStyle: React.CSSProperties = {
    transition: 'fill 0.28s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  const onEnter = hoverAccent ? () => setHovered(true) : undefined;
  const onLeave = hoverAccent ? () => setHovered(false) : undefined;

  const renderSvg = () => {
    if (variant === 'logo') {
      return (
        <svg
          width={width}
          height={height}
          viewBox="-8 -8 272 189"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={ariaLabel}
          className={!glitch ? className : undefined}
          style={{ display: 'block', overflow: 'visible', ...(!glitch ? style : undefined) }}
          onMouseEnter={!glitch ? onEnter : undefined}
          onMouseLeave={!glitch ? onLeave : undefined}
        >
          <path
            d="M119.142 1C115.795 1 112.671 2.67408 110.817 5.46027L10.3402 156.46C5.91786 163.106 10.6826 172 18.6656 172H79.3933C82.7184 172 85.8261 170.347 87.6849 167.59L189.489 16.5902C193.967 9.9482 189.208 1 181.198 1H119.142Z"
            fill="#FFFFFF"
            stroke={outlineStroke}
            strokeWidth="2"
            strokeLinejoin="round"
            style={transitionStyle}
          />
          <path
            d="M111 171.777C150.247 113.589 211.5 22.7773 211.5 22.7773C220 14.2783 227.5 22.7773 227.5 22.7773C241.5 34.7783 245.802 43.4681 251 59.7774C251 59.7774 256 79.7774 254.5 95.7774C254.5 95.7774 253.5 116 241 132.777C241 132.777 232 146 219 155.777C219 155.777 201.5 168 182 170.777C182 170.777 174 171.777 170 171.777C170 171.777 109 172 111 171.777Z"
            fill={secondaryFill}
            stroke={outlineStroke}
            strokeWidth="2"
            strokeLinejoin="round"
            style={transitionStyle}
          />
        </svg>
      );
    }

    if (variant === 'wordmark') {
      return (
        <svg
          width={width}
          height={height}
          viewBox="-8 -8 495 151"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={ariaLabel}
          className={!glitch ? className : undefined}
          style={{ display: 'block', overflow: 'visible', ...(!glitch ? style : undefined) }}
          onMouseEnter={!glitch ? onEnter : undefined}
          onMouseLeave={!glitch ? onLeave : undefined}
        >
          <path
            d="M247.575 134V1H293.18C306.287 2.49309 314.278 6.28325 314.278 6.28325C324.934 11.1071 331.327 19.1468 331.327 19.1468C338.147 25.8083 341.769 37.0639 341.769 37.0639C343.601 41.901 345.179 49.9275 345.179 49.9275C346.22 55.6336 346.564 64.7435 346.564 64.7435C346.644 67.4333 346.564 71.6347 346.564 71.6347C346.332 78.1002 344.54 88.0587 344.54 88.0587C342.302 99.4292 337.081 107.584 337.081 107.584C334.417 112.982 328.344 118.839 328.344 118.839C322.909 124.237 315.557 127.798 315.557 127.798C312.264 129.452 306.819 131.244 306.819 131.244C303.464 132.292 298.082 133.311 298.082 133.311C294.778 133.827 289.557 134 289.557 134H247.575ZM279.328 33.3886V101.382H290.623C296.484 101.382 301.279 98.1658 301.279 98.1658C306.074 95.7539 308.737 91.2746 308.737 91.2746C311.721 87.4845 313.213 81.8567 313.213 81.8567C314.513 77.6758 314.918 70.7159 314.918 70.7159C315.089 67.8513 314.918 63.3653 314.918 63.3653C314.704 57.5078 313.213 52.4542 313.213 52.4542C312.041 47.7453 308.95 43.4957 308.95 43.4957C306.606 39.7055 303.197 37.753 303.197 37.753C300.746 35.8005 295.738 34.3074 295.738 34.3074C293.059 33.5609 291.465 33.5934 288.705 33.3886H279.328Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
          <path
            d="M353.896 134V1H386.17L415.844 54.7513L445.302 1H477.358V134H445.518L446.385 51.9948L426.674 97.4767H404.797L385.087 52.2245L386.17 134H353.896Z"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
          <path
            d="M1.35889 134L42.7964 1H86.3589L127.796 134H93.1589L85.6151 107.331L32.8089 134H1.35889ZM64.6839 31.1024L48.9589 88.6747L76.7964 75.512L64.6839 31.1024Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
          <path
            d="M135.872 134V1H168.384L205.147 72.6506L204.509 1H235.959V134H204.509L166.472 58.9157C166.472 58.9157 167.228 81.9572 167.428 96.5723C167.628 111.187 167.503 134 167.503 134H135.872Z"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
        </svg>
      );
    }

    if (variant === 'horizontal') {
      return (
        <svg
          width={width}
          height={height}
          viewBox="-8 -8 818 189"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={ariaLabel}
          className={!glitch ? className : undefined}
          style={{ display: 'block', overflow: 'visible', ...(!glitch ? style : undefined) }}
          onMouseEnter={!glitch ? onEnter : undefined}
          onMouseLeave={!glitch ? onLeave : undefined}
        >
          <path
            d="M119.142 1C115.795 1 112.671 2.67408 110.817 5.46027L10.3402 156.46C5.91786 163.106 10.6826 172 18.6656 172H79.3933C82.7184 172 85.8261 170.347 87.6849 167.59L189.489 16.5902C193.967 9.9482 189.208 1 181.198 1H119.142Z"
            fill="#FFFFFF"
            stroke={outlineStroke}
            strokeWidth="2"
            strokeLinejoin="round"
            style={transitionStyle}
          />
          <path
            d="M111 171.777C150.247 113.589 211.5 22.7773 211.5 22.7773C220 14.2783 227.5 22.7773 227.5 22.7773C241.5 34.7783 245.802 43.4681 251 59.7774C251 59.7774 256 79.7774 254.5 95.7774C254.5 95.7774 253.5 116 241 132.777C241 132.777 232 146 219 155.777C219 155.777 201.5 168 182 170.777C182 170.777 174 171.777 170 171.777C170 171.777 109 172 111 171.777Z"
            fill={secondaryFill}
            stroke={outlineStroke}
            strokeWidth="2"
            strokeLinejoin="round"
            style={transitionStyle}
          />
          <path
            d="M292 167L292 6"
            stroke={secondaryFill}
            strokeWidth="10"
            strokeLinecap="round"
            style={transitionStyle}
          />
          <path
            d="M571.216 153V20H616.821C629.928 21.4931 637.919 25.2832 637.919 25.2832C648.575 30.1071 654.968 38.1468 654.968 38.1468C661.788 44.8083 665.411 56.0639 665.411 56.0639C667.242 60.901 668.82 68.9275 668.82 68.9275C669.861 74.6336 670.206 83.7435 670.206 83.7435C670.285 86.4333 670.206 90.6347 670.206 90.6347C669.973 97.1002 668.181 107.059 668.181 107.059C665.943 118.429 660.722 126.584 660.722 126.584C658.058 131.982 651.985 137.839 651.985 137.839C646.55 143.237 639.198 146.798 639.198 146.798C635.905 148.452 630.461 150.244 630.461 150.244C627.105 151.292 621.723 152.311 621.723 152.311C618.419 152.827 613.199 153 613.199 153H571.216ZM602.969 52.3886V120.382H614.264C620.125 120.382 624.92 117.166 624.92 117.166C629.715 114.754 632.378 110.275 632.378 110.275C635.362 106.484 636.854 100.857 636.854 100.857C638.154 96.6758 638.559 89.7159 638.559 89.7159C638.73 86.8513 638.559 82.3653 638.559 82.3653C638.346 76.5078 636.854 71.4542 636.854 71.4542C635.682 66.7453 632.592 62.4957 632.592 62.4957C630.247 58.7055 626.838 56.753 626.838 56.753C624.387 54.8005 619.379 53.3074 619.379 53.3074C616.7 52.5609 615.106 52.5934 612.346 52.3886H602.969Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
          <path
            d="M677.537 153V20H709.811L739.485 73.7513L768.943 20H801V153H769.159L770.026 70.9948L750.315 116.477H728.438L708.728 71.2245L709.811 153H677.537Z"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
          <path
            d="M325 153L366.438 20H410L451.438 153H416.8L409.256 126.331L356.45 153H325ZM388.325 50.1024L372.6 107.675L400.438 94.512L388.325 50.1024Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
          <path
            d="M459.513 153V20H492.025L528.788 91.6506L528.15 20H559.6V153H528.15L490.113 77.9157C490.113 77.9157 490.869 100.957 491.069 115.572C491.269 130.187 491.144 153 491.144 153H459.513Z"
            fill={secondaryFill}
            stroke={wordStroke}
            strokeWidth={activeTone === 'accent' ? 2 : 0}
            style={transitionStyle}
          />
        </svg>
      );
    }

    // Stacked 2x2 lockup (logoxnama-singkat2.svg -> logoxnama-singkat3.svg)
    return (
      <svg
        width={width}
        height={height}
        viewBox="-8 -8 498 189"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={ariaLabel}
        className={!glitch ? className : undefined}
        style={{ display: 'block', overflow: 'visible', ...(!glitch ? style : undefined) }}
        onMouseEnter={!glitch ? onEnter : undefined}
        onMouseLeave={!glitch ? onLeave : undefined}
      >
        <path
          d="M119.142 1C115.795 1 112.671 2.67408 110.817 5.46027L10.3402 156.46C5.91786 163.106 10.6826 172 18.6656 172H79.3933C82.7184 172 85.8261 170.347 87.6849 167.59L189.489 16.5902C193.967 9.9482 189.208 1 181.198 1H119.142Z"
          fill="#FFFFFF"
          stroke={outlineStroke}
          strokeWidth="2"
          strokeLinejoin="round"
          style={transitionStyle}
        />
        <path
          d="M111 171.777C150.247 113.589 211.5 22.7773 211.5 22.7773C220 14.2783 227.5 22.7773 227.5 22.7773C241.5 34.7783 245.802 43.4681 251 59.7774C251 59.7774 256 79.7774 254.5 95.7774C254.5 95.7774 253.5 116 241 132.777C241 132.777 232 146 219 155.777C219 155.777 201.5 168 182 170.777C182 170.777 174 171.777 170 171.777C170 171.777 109 172 111 171.777Z"
          fill={secondaryFill}
          stroke={outlineStroke}
          strokeWidth="2"
          strokeLinejoin="round"
          style={transitionStyle}
        />
        <path
          d="M292 167L292 6"
          stroke={secondaryFill}
          strokeWidth="10"
          strokeLinecap="round"
          style={transitionStyle}
        />
        <path
          d="M330 169V92H359.246C367.651 92.8644 372.776 95.0587 372.776 95.0587C379.61 97.8515 383.71 102.506 383.71 102.506C388.083 106.363 390.406 112.879 390.406 112.879C391.581 115.68 392.593 120.326 392.593 120.326C393.26 123.63 393.481 128.904 393.481 128.904C393.532 130.461 393.481 132.894 393.481 132.894C393.332 136.637 392.183 142.402 392.183 142.402C390.748 148.985 387.4 153.706 387.4 153.706C385.691 156.832 381.796 160.223 381.796 160.223C378.311 163.348 373.596 165.409 373.596 165.409C371.484 166.367 367.993 167.404 367.993 167.404C365.841 168.011 362.39 168.601 362.39 168.601C360.271 168.9 356.923 169 356.923 169H330ZM350.363 110.751V150.116H357.606C361.365 150.116 364.44 148.254 364.44 148.254C367.515 146.858 369.223 144.264 369.223 144.264C371.136 142.07 372.093 138.812 372.093 138.812C372.927 136.391 373.186 132.362 373.186 132.362C373.296 130.703 373.186 128.106 373.186 128.106C373.05 124.715 372.093 121.789 372.093 121.789C371.341 119.063 369.36 116.603 369.36 116.603C367.856 114.408 365.67 113.278 365.67 113.278C364.098 112.148 360.886 111.283 360.886 111.283C359.169 110.851 358.146 110.87 356.376 110.751H350.363Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill={secondaryFill}
          stroke={wordStroke}
          strokeWidth={activeTone === 'accent' ? 2 : 0}
          style={transitionStyle}
        />
        <path
          d="M401.825 169V92H422.522L441.552 123.119L460.443 92H481V169H460.582L461.137 121.523L448.497 147.855H434.468L421.827 121.656L422.522 169H401.825Z"
          fill={secondaryFill}
          stroke={wordStroke}
          strokeWidth={activeTone === 'accent' ? 2 : 0}
          style={transitionStyle}
        />
        <path
          d="M330 81L356.573 4H384.51L411.083 81H388.87L384.033 65.5603L350.169 81H330ZM370.61 21.4277L360.525 54.759L378.377 47.1386L370.61 21.4277Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill={secondaryFill}
          stroke={wordStroke}
          strokeWidth={activeTone === 'accent' ? 2 : 0}
          style={transitionStyle}
        />
        <path
          d="M416.262 81V4H437.112L460.687 45.4819L460.278 4H480.447V81H460.278L435.885 37.5301C435.885 37.5301 436.37 50.87 436.498 59.3313C436.627 67.7927 436.547 81 436.547 81H416.262Z"
          fill={secondaryFill}
          stroke={wordStroke}
          strokeWidth={activeTone === 'accent' ? 2 : 0}
          style={transitionStyle}
        />
      </svg>
    );
  };

  return (
    <GlitchIcon
      disabled={!glitch}
      className={className}
      style={style}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {renderSvg()}
    </GlitchIcon>
  );
}

