import { featured, more } from "../content/projects";
import Scene from "./Scene";

const Featured = ({ id, name, text, stack, links }) => (
  <Scene id={id} aria-labelledby={`${id}-name`}>
    <h3 id={`${id}-name`} className='text-[clamp(3.2rem,14vw,5rem)] leading-[0.88] lg:text-[clamp(4rem,6.6vw,7.25rem)]'>{name}</h3>
    <p className='mt-6 lg:mt-8 lg:text-xl lg:leading-relaxed'>{text}</p>
    <p className='mt-4 font-semibold'>{stack}</p>
    <div className='mt-7 flex flex-wrap items-center gap-x-7 gap-y-2'>
      {links.map((l, i) => (
        <a key={l.href} href={l.href} target='_blank' rel='noreferrer' className={i === 0 && links.length > 1 ? "btn" : "link"}>
          {l.label}
        </a>
      ))}
    </div>
  </Scene>
);

const Row = ({ name, what, stack, href }) => (
  <li className='grid gap-x-8 border-t-2 border-current py-4 lg:grid-cols-[1.15fr_1.7fr_1fr_6.5rem] lg:items-baseline lg:py-3.5'>
    <h3 className='text-2xl font-bold leading-tight tracking-tight'>{name}</h3>
    <p>{what}</p>
    <p className='text-base'>{stack}</p>
    {href ? (
      <a href={href} target='_blank' rel='noreferrer' className='link lg:min-h-0 lg:justify-self-end'>
        {href.includes("github.com") ? "Code" : "Visit"}<span className='sr-only'>: {name}</span>
      </a>
    ) : (
      <p className='text-base lg:justify-self-end'>Private</p>
    )}
  </li>
);

const Projects = () => (
  <>
    <h2 className='sr-only'>Projects</h2>
    {featured.map((p) => (
      <Featured key={p.id} {...p} />
    ))}
    <section id='more' data-scene='more' className='relative z-10 bg-air'>
      <div className='mx-auto px-5 py-24 sm:px-10 lg:px-[4.5vw] lg:py-36'>
        <h2 className='text-[clamp(3rem,13vw,4.5rem)] leading-[0.9] lg:text-[clamp(4rem,6.6vw,7.25rem)]'>Nineteen more</h2>
        <ul className='mt-10 lg:mt-14'>
          {more.map((p) => (
            <Row key={p.name} {...p} />
          ))}
        </ul>
      </div>
    </section>
  </>
);

export default Projects;
