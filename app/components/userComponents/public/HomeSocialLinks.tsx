import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp, FaEnvelope } from "react-icons/fa6";
import type { CSSProperties } from "react";

const links = [
    { label: "Facebook", href: "https://www.facebook.com/", Icon: FaFacebookF, color: "#1877F2", external: true },
    { label: "Instagram", href: "https://www.instagram.com/", Icon: FaInstagram, color: "#D9468D", external: true },
    { label: "Email", href: "mailto:support@karmass.com", Icon: FaEnvelope, color: "#0877D9", external: false },
    { label: "WhatsApp", href: "https://www.whatsapp.com/", Icon: FaWhatsapp, color: "#25D366", external: true },
    { label: "TikTok", href: "https://www.tiktok.com/", Icon: FaTiktok, color: "#111827", external: true },
];

export function HomeSocialLinks({ compact = false }: { compact?: boolean }) {
    return (
        <nav aria-label="EMEVEND social links" className="flex items-center gap-2">
            {links.map(({ label, href, Icon, color, external }) => (
                <a
                    key={label}
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-label={label === "Email" ? "Email EMEVEND support" : `Visit EMEVEND on ${label}`}
                    title={label}
                    className={`${compact ? "size-9" : "size-10"} group inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[var(--social-color)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-transparent hover:bg-[var(--social-color)] hover:text-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF] focus-visible:ring-offset-2`}
                    style={{ "--social-color": color } as CSSProperties}
                >
                    <Icon size={compact ? 16 : 17} aria-hidden="true" />
                </a>
            ))}
        </nav>
    );
}
