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
    LU: <Rows colors={["#ef3340", "#ffffff", "#00a3e0"]} />,
    NL: <Rows colors={["#ae1c28", "#ffffff", "#21468b"]} />,
    SE: <NordicCross field="#006aa7" cross="#fecc02" />,
    SI: (
        <>
            <Rows colors={["#ffffff", "#005da4", "#ed1c24"]} />
            {/* Without the shield this would be the Russian flag. */}
            <path d="M3 1.5h4v3.6Q7 7 5 7.8 3 7 3 5.1z" fill="#005da4" stroke="#ed1c24" strokeWidth="0.5" />
            <path d="M3.4 5.8 5 3.4l1.6 2.4L5 7.1z" fill="#ffffff" />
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
