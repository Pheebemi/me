import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { live } from "../world/stage";
import Scene from "./Scene";

const EMPTY = { name: "", email: "", message: "" };

const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  const result = useRef(null);
  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error(`Contact form returned ${response.status}`);
      live.sentAt = performance.now();
      setForm(EMPTY);
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
    result.current?.focus();
  };

  return (
    <Scene id='contact'>
      <h2 className='text-[clamp(3.2rem,14vw,5rem)] leading-[0.88] lg:text-[clamp(4rem,6.6vw,7.25rem)]'>Write to me</h2>
      <p className='mt-5'>Tell me what you want to build, or what isn’t working. I read every message and reply by email.</p>
      <form onSubmit={submit} className='mt-8 grid gap-5'>
        <div className='grid gap-5 sm:grid-cols-2'>
          <label className='grid gap-2 font-semibold'>
            Your name
            <input className='field font-normal' type='text' name='name' autoComplete='name' required value={form.name} onChange={change} />
          </label>
          <label className='grid gap-2 font-semibold'>
            Your email
            <input className='field font-normal' type='email' name='email' autoComplete='email' required value={form.email} onChange={change} />
          </label>
        </div>
        <label className='grid gap-2 font-semibold'>
          Your message
          <textarea className='field resize-y font-normal' name='message' rows={5} required value={form.message} onChange={change} />
        </label>
        <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
          <button type='submit' className='btn disabled:opacity-60' disabled={status === "sending"}>
            {status === "sending" ? "Sending" : "Send message"}
          </button>
          <p ref={result} tabIndex={-1} role='status' className='max-w-[19rem] outline-none'>
            {status === "sent" && "Sent. I’ll reply to your email."}
            {status === "failed" && "That didn’t send. Your message is still here, so please try again."}
          </p>
        </div>
      </form>
      <footer className='mt-14 flex flex-wrap gap-x-7 gap-y-1 text-base'>
        <a className='link' href='https://github.com/Pheebemi' target='_blank' rel='noreferrer'>GitHub</a>
        <Link className='link' to='/privacy-policy'>Privacy policy</Link>
      </footer>
    </Scene>
  );
};

export default Contact;
