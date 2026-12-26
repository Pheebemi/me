// One screen of the story. Text sits left on desktop, and below the 3D on phones.
const Scene = ({ id, scene = id, children, className = "", ...rest }) => (
  <section id={id} data-scene={scene} className={`relative z-10 ${className}`} {...rest}>
    <div className='mx-auto flex flex-col justify-end pt-[52svh] lg:min-h-[108svh] lg:justify-center lg:px-[4.5vw] lg:py-28'>
      <div className='sheet min-h-[56svh] lg:min-h-0 lg:w-[42%] lg:max-w-[38rem]'>{children}</div>
    </div>
  </section>
);

export default Scene;
