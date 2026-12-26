const Hero = () => (
  <section id='top' data-scene='hero' className='relative z-10'>
    <div className='mx-auto flex min-h-[100svh] flex-col justify-end px-5 pb-10 sm:px-10 lg:justify-center lg:px-[4.5vw] lg:pb-0'>
      <div className='lg:w-[46%]'>
        <h1 className='text-[clamp(3.4rem,18vw,7rem)] leading-[0.84] lg:text-[clamp(4.75rem,7.9vw,9rem)]'>
          Lemuel <br />
          Emmanuel
        </h1>
        <p className='mt-6 max-w-[33rem] text-lg leading-relaxed lg:mt-8 lg:text-[1.375rem]'>
          Full-stack developer and AI product engineer. I trained as an agricultural engineer; now I build software for
          Nigerian schools, clinics, farms and elections.
        </p>
        <div className='mt-7 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-9'>
          <a href='#jenjo' className='btn'>See the projects</a>
          <p className='hidden max-w-[15rem] text-base leading-snug lg:block'>Or pick a plot. Each one is something I built.</p>
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
