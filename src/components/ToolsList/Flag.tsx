import React from "react";
import type { TFlag } from "../../types/tools.d";

const WIDTH = 18;
const HEIGHT = 12;

type TColors = readonly [string, string, string];

const Rows = ({ colors }: { colors: TColors }) => (
    <>
        {colors.map((color, row) => (
            <rect key={row} y={row * 4} width={WIDTH} height="4" fill={color} />
        ))}
    </>
);

const Columns = ({ colors }: { colors: TColors }) => (
    <>
        {colors.map((color, column) => (
            <rect key={column} x={column * 6} width="6" height={HEIGHT} fill={color} />
        ))}
    </>
);

const NordicCross = ({ field, cross }: { field: string; cross: string }) => (
    <>
        <rect width={WIDTH} height={HEIGHT} fill={field} />
        <path d="M5 0h2.5v12H5zM0 4.75h18v2.5H0z" fill={cross} />
    </>
);

const STARS = Array.from({ length: 12 }, (_, index) => {
    const angle = (index * Math.PI) / 6;
    return { x: (9 + 4 * Math.sin(angle)).toFixed(2), y: (6 - 4 * Math.cos(angle)).toFixed(2) };
});

const EuropeanStars = () => (
    <>
        <rect width={WIDTH} height={HEIGHT} fill="#003399" />
        {STARS.map(({ x, y }) => (
            <circle key={`${x},${y}`} cx={x} cy={y} r="0.7" fill="#ffcc00" />
        ))}
    </>
);

/** Record over TFlag: adding a country without drawing its flag is a type error. */
const FLAGS: Record<TFlag, React.ReactNode> = {
    EU: <EuropeanStars />,
    CH: (
        <>
            <rect width={WIDTH} height={HEIGHT} fill="#da291c" />
            <path d="M7.75 2.5h2.5v7h-2.5zM5.5 4.75h7v2.5h-7z" fill="#ffffff" />
        </>
    ),
    CZ: (
        <>
            <rect width={WIDTH} height={HEIGHT} fill="#ffffff" />
            <rect y="6" width={WIDTH} height="6" fill="#d7141a" />
            <path d="M0 0l9 6-9 6z" fill="#11457e" />
        </>
    ),
    DE: <Rows colors={["#000000", "#dd0000", "#ffcc00"]} />,
    DK: <NordicCross field="#c8102e" cross="#ffffff" />,
    EE: <Rows colors={["#0072ce", "#000000", "#ffffff"]} />,
    ES: (
        <>
            <rect width={WIDTH} height={HEIGHT} fill="#aa151b" />
            <rect y="3" width={WIDTH} height="6" fill="#f1bf00" />
        </>
    ),
    FI: <NordicCross field="#ffffff" cross="#002f6c" />,
    FR: <Columns colors={["#000091", "#ffffff", "#e1000f"]} />,
    GB: (
        <>
            <rect width={WIDTH} height={HEIGHT} fill="#012169" />
            <path d="M0 0l18 12M18 0L0 12" stroke="#ffffff" strokeWidth="2.4" />
            <path d="M0 0l18 12M18 0L0 12" stroke="#c8102e" strokeWidth="0.8" />
            <path d="M9 0v12M0 6h18" stroke="#ffffff" strokeWidth="4" />
            <path d="M9 0v12M0 6h18" stroke="#c8102e" strokeWidth="2.4" />
        </>
    ),
    HU: <Rows colors={["#ce2939", "#ffffff", "#477050"]} />,
    IT: <Columns colors={["#008c45", "#ffffff", "#cd212a"]} />,
    LU: <Rows colors={["#ef3340", "#ffffff", "#00a3e0"]} />,
    LV: (
        <>
            <rect width={WIDTH} height={HEIGHT} fill="#9d2235" />
            <rect y="4.8" width={WIDTH} height="2.4" fill="#ffffff" />
        </>
    ),
    NL: <Rows colors={["#ae1c28", "#ffffff", "#21468b"]} />,
    PL: (
        <>
            <rect width={WIDTH} height={HEIGHT} fill="#ffffff" />
            <rect y="6" width={WIDTH} height="6" fill="#dc143c" />
        </>
    ),
    SE: <NordicCross field="#006aa7" cross="#fecc02" />,
    SI: (
        <>
            <Rows colors={["#ffffff", "#005da4", "#ed1c24"]} />
            {/* Without the shield this would be the Russian flag. */}
            <path d="M3 1.5h4v3.6Q7 7 5 7.8 3 7 3 5.1z" fill="#005da4" stroke="#ed1c24" strokeWidth="0.5" />
            <path d="M3.4 5.8 5 3.4l1.6 2.4L5 7.1z" fill="#ffffff" />
        </>
    ),
    SK: (
        <>
            <Rows colors={["#ffffff", "#0b4ea2", "#ee1c25"]} />
            <path d="M3 2.5h5v4Q8 8.8 5.5 9.8 3 8.8 3 6.5z" fill="#ee1c25" stroke="#ffffff" strokeWidth="0.6" />
            <path d="M5.5 3.4v4.8M4.5 4.6h2M4.1 6h2.8" stroke="#ffffff" strokeWidth="0.7" />
        </>
    ),
};

/** Decorative: always place it next to the name, which screen readers announce. */
const Flag = ({ code }: { code: TFlag }) => (
    <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-3 w-[18px] shrink-0 outline outline-1 outline-border"
        aria-hidden="true"
        focusable="false"
    >
        {FLAGS[code]}
    </svg>
);

export default Flag;
