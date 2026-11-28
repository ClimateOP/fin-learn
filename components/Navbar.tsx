import Link from "next/link";

export default function Navbar({
  logoHref = "/",
  children,
}: {
  logoHref?: string;
  children?: React.ReactNode;
}) {
  return (
    <nav>
      <Link href={logoHref} className="logo">
        <span className="dot"></span> FinLearn
      </Link>
      <ul className="nav-links">{children}</ul>
    </nav>
  );
}
