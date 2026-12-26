import { jobs } from "../content/jobs";

const Experience = () => (
  <section id='experience' data-scene='experience' className='relative z-10'>
    <div className='mx-auto lg:px-[4.5vw]'>
      <div className='pt-[52svh] lg:w-[42%] lg:max-w-[36rem] lg:pt-[32svh]'>
        <div className='sheet'>
          <h2 className='text-[clamp(3rem,13vw,4.5rem)] leading-[0.9] lg:text-[clamp(3.6rem,5.8vw,6.25rem)]'>Where I’ve worked</h2>
          <ol className='mt-12 space-y-14 lg:mt-24 lg:space-y-[24svh] lg:pb-[24svh]'>
            {jobs.map((j) => (
              <li key={j.company}>
                <h3 className='text-4xl leading-[0.98] lg:text-[3.25rem]'>{j.company}</h3>
                <p className='mt-3 text-xl font-semibold'>{j.role}</p>
                <p>{j.dates}</p>
                <p className='mt-3'>{j.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  </section>
);

export default Experience;
