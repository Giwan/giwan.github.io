/**
 * The site logo - newspaper style masthead
 */
import React from "react";
import { SITE_CONFIG } from "@/config";

const HeaderLogo = () => (
    <div className="flex flex-col">
        <div className="mb-2">{Logo()}</div>
    </div>
);

export default HeaderLogo;

function Logo() {
    return (
        <p className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary mb-1">
            <a href="/" className="focus-editorial inline-flex min-h-9 items-center hover:opacity-90 transition-opacity" aria-label={`G1 - ${SITE_CONFIG.title} home`}>
                G1
            </a>
        </p>
    );
}
