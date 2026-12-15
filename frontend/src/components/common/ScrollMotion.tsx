import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  thousandSeparator?: string;
  decimalSeparator?: string;
  duration?: number;
  className?: string;
  useGrouping?: boolean;
}

function formatNumber(
  num: number,
  decimals: number,
  thousandSeparator: string,
  decimalSeparator: string,
  useGrouping: boolean
): string {
  const fixed = num.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const groupedInt = useGrouping
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator)
    : intPart;
  return decPart !== undefined ? `${groupedInt}${decimalSeparator}${decPart}` : groupedInt;
}

/**
 * Smoothly animates a numeric value from 0 (or previous value) when scrolled into view.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  thousandSeparator = ".",
  decimalSeparator = ",",
  duration = 1100,
  className = "",
  useGrouping = true,
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const [displayValue, setDisplayValue] = useState(0);
  const prevValueRef = useRef(0);

  useEffect(() => {
    if (!isInView) return;

    const startValue = prevValueRef.current;
    const targetValue = value;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic for crisp deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (targetValue - startValue) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = targetValue;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, value, duration]);

  const formatted = formatNumber(
    displayValue,
    decimals,
    thousandSeparator,
    decimalSeparator,
    useGrouping
  );

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

interface ParsedTextNumber {
  prefix: string;
  value: number;
  decimals: number;
  thousandSeparator: string;
  decimalSeparator: string;
  useGrouping: boolean;
  suffix: string;
}

function parseDisplayNumber(input: string): ParsedTextNumber | null {
  const match = input.match(/^([^\d\-+]*)([+-]?\d[\d.,]*)(.*)$/);
  if (!match) return null;

  const [, rawPrefix, rawNum, suffix] = match;
  let signPrefix = rawPrefix;
  let numStr = rawNum;

  if (numStr.startsWith("+") || numStr.startsWith("-")) {
    signPrefix += numStr[0];
    numStr = numStr.slice(1);
  }

  const dotMatches = numStr.match(/\./g) || [];
  const commaMatches = numStr.match(/,/g) || [];

  let normalized = numStr;
  let decimals = 0;
  let thousandSeparator = ".";
  let decimalSeparator = ",";
  let useGrouping = false;

  if (commaMatches.length === 1 && dotMatches.length === 0) {
    // e.g. "2,5"
    const [, dec = ""] = numStr.split(",");
    decimals = dec.length;
    decimalSeparator = ",";
    normalized = numStr.replace(",", ".");
  } else if (dotMatches.length > 1) {
    // e.g. "18.500.000" -> thousands separated by "."
    useGrouping = true;
    thousandSeparator = ".";
    normalized = numStr.replace(/\./g, "");
  } else if (dotMatches.length === 1) {
    const [, afterDot = ""] = numStr.split(".");
    if (afterDot.length === 3 && numStr.length >= 5) {
      // e.g. "120.450" or "616.600" or "99.000"
      useGrouping = true;
      thousandSeparator = ".";
      normalized = numStr.replace(/\./g, "");
    } else {
      // e.g. "14.8", "28.5", "99.98", "4.7", "37.1"
      decimals = afterDot.length;
      decimalSeparator = ".";
      normalized = numStr;
    }
  } else if (commaMatches.length > 1) {
    useGrouping = true;
    thousandSeparator = ",";
    normalized = numStr.replace(/,/g, "");
  }

  const parsed = Number(normalized);
  if (Number.isNaN(parsed)) return null;

  return {
    prefix: signPrefix,
    value: parsed,
    decimals,
    thousandSeparator,
    decimalSeparator,
    useGrouping,
    suffix,
  };
}

interface AnimatedTextNumberProps {
  text: string;
  duration?: number;
  className?: string;
}

/**
 * Automatically parses formatted strings like "+28.5%", "120.450+", "18.500.000 ₫",
 * "14.8 triệu" and animates the numeric portion on scroll into view.
 */
export const AnimatedTextNumber: React.FC<AnimatedTextNumberProps> = ({
  text,
  duration = 1100,
  className = "",
}) => {
  const parsed = parseDisplayNumber(text);
  if (!parsed) {
    return <span className={className}>{text}</span>;
  }

  return (
    <AnimatedNumber
      value={parsed.value}
      decimals={parsed.decimals}
      prefix={parsed.prefix}
      suffix={parsed.suffix}
      thousandSeparator={parsed.thousandSeparator}
      decimalSeparator={parsed.decimalSeparator}
      useGrouping={parsed.useGrouping}
      duration={duration}
      className={className}
    />
  );
};

interface AnimatedBarProps {
  percent: number;
  direction?: "horizontal" | "vertical";
  delay?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * Scroll-triggered animated bar for progress indicators and column charts.
 */
export const AnimatedBar: React.FC<AnimatedBarProps> = ({
  percent,
  direction = "horizontal",
  delay = 0,
  duration = 0.85,
  className = "",
  style,
  children,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));

  if (direction === "vertical") {
    return (
      <motion.div
        initial={{ height: "0%" }}
        whileInView={{ height: `${clamped}%` }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={className}
        style={style}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ width: "0%" }}
      whileInView={{ width: `${clamped}%` }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
};
