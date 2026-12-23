const networks = [
  [
    "Instagram",
    "https://www.instagram.com/",
    <g key="ig">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="12"
        cy="12"
        r="4.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="17.6" cy="6.6" r="1.2" />
    </g>,
  ],
  [
    "Facebook",
    "https://www.facebook.com/",
    <path
      key="fb"
      d="M14 22v-9h3l.55-3.5H14V7.3c0-1.2.43-1.8 1.95-1.8H18V2.3c-.74-.12-1.95-.3-3.28-.3C11.58 2 10 3.95 10 7v2.5H7V13h3v9z"
    />,
  ],
  [
    "TikTok",
    "https://www.tiktok.com/",
    <path
      key="tt"
      d="M13 2h3.4c.2 2.9 2 4.8 5 5.1v3.5c-1.9 0-3.6-.63-5-1.61v6.5A6.55 6.55 0 1 1 11 9v3.65a3.04 3.04 0 1 0 2 2.85Z"
    />,
  ],
  [
    "X",
    "https://x.com/",
    <path
      key="x"
      fillRule="evenodd"
      d="M2 3h6.4l4.82 6.43L18.9 3h2.4l-6.95 7.93L22 21h-6.36l-5.18-6.84L4.45 21H2l7.31-8.34zm3.57 1.77 10.96 14.46h1.9L7.48 4.77z"
    />,
  ],
] as const;
export default function Social() {
  return (
    <ul className="socials" aria-label="Redes sociales">
      {networks.map(([name, url, icon]) => (
        <li key={name}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Abrir " + name}
            title={name}
          >
            <svg
              aria-hidden
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              {icon}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
