import { profile } from "../assets";
import { stack } from "../content/stack";
import Scene from "./Scene";

const About = ({ has3D }) => (
  <Scene id='about'>
    <h2 className='text-[clamp(2.6rem,10vw,3.5rem)] leading-[0.95] lg:text-[clamp(3rem,4.6vw,5rem)]'>From farmland to software</h2>
    <img
      src={profile}
      alt='Portrait of Lemuel Emmanuel'
      width='1153'
      height='1620'
      className={has3D ? "sr-only" : "mt-8 h-auto w-full max-w-sm rounded-2xl"}
    />
    <p className='mt-6'>
      I’m a full-stack developer, an AI product engineer, and the creator of Jenjo AI, an app that teaches the language of
      the Dza people of Taraba State.
    </p>
    <p className='mt-4'>
      My degree is a Bachelor of Engineering in Agricultural Engineering from the University of Maiduguri, Borno State.
      Since then I’ve built APIs, web apps and mobile apps, handling payments, logins, databases and deployment along the way.
    </p>
    <dl className='mt-8 grid gap-x-6 gap-y-2.5 sm:grid-cols-[6.5rem_1fr]'>
      {stack.map((s) => (
        <div key={s.label} className='contents'>
          <dt className='font-display text-xl font-bold leading-tight'>{s.label}</dt>
          <dd className='mb-2 sm:mb-0'>{s.items}</dd>
        </div>
      ))}
    </dl>
  </Scene>
);

export default About;
