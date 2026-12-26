import { Link } from "react-router-dom";

const links = [
  { href: "#jenjo", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

const Nav = () => (
  <header className='absolute inset-x-0 top-0 z-20'>
    <nav aria-label='Main' className='mx-auto flex items-center justify-between px-5 py-4 sm:px-10 lg:px-[4.5vw] lg:py-7'>
      <Link to='/' className='flex min-h-[2.75rem] items-center font-display text-lg font-extrabold min-[360px]:text-2xl tracking-tight'>
        Pheebemi
      </Link>
      <ul className='flex gap-3 text-[0.8rem] font-semibold min-[360px]:gap-4 min-[360px]:text-[0.95rem] sm:gap-8 sm:text-base'>
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className='flex min-h-[2.75rem] items-center underline-offset-[6px] hover:underline'>{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  </header>
);

export default Nav;
