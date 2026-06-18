import React, { useState } from 'react';

const SOCIALS = [
  {
    label: 'GitHub',
    handle: 'plasma-wastaken',
    href: 'https://github.com/plasma-wastaken',
  },
  {
    label: 'LinkedIn',
    handle: 'tanmay-parashar',
    href: 'https://www.linkedin.com/in/tanmay-parashar-360642385/',
  },
  {
    label: 'Instagram',
    handle: 'sneegsneak',
    href: 'https://instagram.com/sneegsneak',
  },
  {
    label: 'Email',
    handle: 'ytplasma6@gmail.com',
    href: 'mailto:ytplasma6@gmail.com',
  },
];

export default function Contact() {
  const [form, setForm]     = useState({ name: '', email: '', message: '', _honey: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;

    /* Honeypot check: If the hidden field has been filled, it's a bot.
       We silently succeed without calling the backend API to avoid spam. */
    if (form._honey) {
      setStatus('sent');
      setForm({ name: '', email: '', message: '', _honey: '' });
      setTimeout(() => setStatus('idle'), 4000);
      return;
    }

    setStatus('sending');

    try {
      const response = await fetch("https://formsubmit.co/ajax/ytplasma6@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          _honey: form._honey,
          _subject: `New Message from Portfolio: ${form.name}`,
          _captcha: "false"
        })
      });

      if (response.ok) {
        setStatus('sent');
        setForm({ name: '', email: '', message: '', _honey: '' });
        setTimeout(() => setStatus('idle'), 4000);
      } else {
        setStatus('error');
        setTimeout(() => setStatus('idle'), 4000);
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  return (
    <section
      id="contact"
      className="relative w-full py-28 md:py-40 px-6 md:px-16 hairline-top"
    >
      <span className="block font-mono text-[10px] tracking-[.22em] text-[#7A7672] uppercase mb-10">
        Contact
      </span>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-24">

        {/* Left — form */}
        <div>
          <h2
            className="font-display font-bold text-[#E8E3D9] mb-10 leading-tight"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}
          >
            Let's build<br />something.
          </h2>

          <form onSubmit={onSubmit} className="flex flex-col gap-8">
            {/* Honeypot field for spam bots */}
            <input
              type="text"
              name="_honey"
              value={form._honey}
              onChange={onChange}
              tabIndex={-1}
              autoComplete="off"
              className="absolute opacity-0 pointer-events-none -z-50 w-0 h-0"
              style={{ left: '-9999px', top: '-9999px' }}
            />

            {/* Name */}
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] text-[#7A7672] tracking-widest uppercase">Name</span>
              <input
                name="name"
                type="text"
                required
                placeholder="Your name"
                value={form.name}
                onChange={onChange}
                className="bg-transparent border-b border-[rgba(232,227,217,.12)] focus:border-[#C9A84C] pb-2 text-sm text-[#E8E3D9] placeholder-[rgba(232,227,217,.2)] outline-none transition-colors duration-300 font-body"
              />
            </label>

            {/* Email */}
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] text-[#7A7672] tracking-widest uppercase">Email</span>
              <input
                name="email"
                type="email"
                required
                placeholder="your@email.com"
                value={form.email}
                onChange={onChange}
                className="bg-transparent border-b border-[rgba(232,227,217,.12)] focus:border-[#C9A84C] pb-2 text-sm text-[#E8E3D9] placeholder-[rgba(232,227,217,.2)] outline-none transition-colors duration-300 font-body"
              />
            </label>

            {/* Message */}
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] text-[#7A7672] tracking-widest uppercase">Message</span>
              <textarea
                name="message"
                rows={3}
                required
                placeholder="What are you building?"
                value={form.message}
                onChange={onChange}
                className="bg-transparent border-b border-[rgba(232,227,217,.12)] focus:border-[#C9A84C] pb-2 text-sm text-[#E8E3D9] placeholder-[rgba(232,227,217,.2)] outline-none transition-colors duration-300 font-body resize-none"
              />
            </label>

            <button
              type="submit"
              disabled={status !== 'idle'}
              className="w-max px-7 py-2.5 border border-[rgba(232,227,217,.2)] rounded-full font-mono text-[11px] tracking-widest uppercase text-[#E8E3D9] hover:border-[#C9A84C] hover:text-[#C9A84C] transition-all duration-300 disabled:opacity-40"
            >
              {status === 'idle'    && 'Send Message'}
              {status === 'sending' && 'Sending…'}
              {status === 'sent'    && 'Message Sent ✓'}
              {status === 'error'   && 'Error! Try Again'}
            </button>
          </form>
        </div>

        {/* Right — social links */}
        <div className="flex flex-col justify-center">
          <p className="font-mono text-[10px] text-[#7A7672] tracking-widest uppercase mb-6">
            Find me
          </p>

          <div className="flex flex-col border-t border-[rgba(232,227,217,.08)]">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target={s.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noreferrer"
                className="group flex items-center justify-between py-5 border-b border-[rgba(232,227,217,.08)] hover:border-[rgba(201,168,76,.3)] transition-colors duration-300"
              >
                <span className="font-display font-bold text-[#E8E3D9] text-base group-hover:text-[#C9A84C] transition-colors duration-300 group-hover:translate-x-1.5 inline-block transition-transform">
                  {s.label}
                </span>
                <span className="font-mono text-[10px] text-[#7A7672] tracking-wider group-hover:text-[#C9A84C] transition-colors duration-300">
                  {s.handle}
                </span>
              </a>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
