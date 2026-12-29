import { useRef, useState, useEffect } from 'react'
import { useSplitTextReveal, useStaggerReveal } from '../hooks/useAnime'
import { PHONE_DISPLAY, PHONE_TEL, whatsappLink, EMAIL_ADDRESS, EMAIL_DISPLAY, emailLink } from '../config'
import { trackEvent } from '../lib/analytics'

export default function CTASection() {
  const sectionRef = useRef<HTMLElement>(null)
  const title1Ref = useRef<HTMLHeadingElement>(null)
  const title2Ref = useRef<HTMLHeadingElement>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submittedMethod, setSubmittedMethod] = useState<'email' | 'whatsapp'>('email')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', interest: '', notes: '' })

  useSplitTextReveal(title1Ref, { scrollTrigger: true, delay: 0 })
  useSplitTextReveal(title2Ref, { scrollTrigger: true, delay: 200 })
  useStaggerReveal(sectionRef, '.cta-fade', { y: 30, delay: 400 })

  const openModal = () => {
    setSubmitted(false)
    setErrorMessage('')
    document.getElementById('enquire-modal')?.classList.remove('hidden')
  }
  const closeModal = () => document.getElementById('enquire-modal')?.classList.add('hidden')

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const buildLeadMessage = () => {
    return (
      `Hi, I'm interested in Jayabheri The Pinnacle.\n\n` +
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      `Phone: ${formData.phone}\n` +
      `Configuration: ${formData.interest || 'Not specified'}\n` +
      (formData.notes ? `Notes: ${formData.notes}\n` : '')
    )
  }

  // Handle direct Email Submission via SMTP API with automatic Mailto fallback
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.phone) {
      setErrorMessage('Please provide your name, email, and phone number.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = await response.json()
      if (!response.ok || result.success !== true) {
        throw new Error(`Server returned ${response.status}`)
      }

      trackEvent('generate_lead', {
        method: 'email',
        configuration: formData.interest || 'unspecified',
      })
      setSubmittedMethod('email')
      setSubmitted(true)
    } catch {
      // An email draft is not a delivered enquiry. Keep the form and offer an explicit fallback.
      setErrorMessage('Online email delivery is unavailable. You can open an email draft below and send it yourself.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle WhatsApp routing
  const handleWhatsAppSubmit = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.phone) {
      setErrorMessage('Please enter at least your name and phone number for WhatsApp enquiry.')
      return
    }

    const message = buildLeadMessage()
    trackEvent('generate_lead', {
      method: 'whatsapp',
      configuration: formData.interest || 'unspecified',
    })
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer')
    setSubmittedMethod('whatsapp')
    setSubmitted(true)
  }

  return (
    <>
      <section ref={sectionRef} id="cta" className="relative bg-charcoal section-py border-t border-[rgba(154,123,79,0.1)]">
        <div className="container-site text-center max-w-5xl">
          
          <div className="cta-fade flex justify-center mb-10">
            <span className="section-label !mb-0">YOUR NEXT CHAPTER</span>
          </div>
          
          <h2 ref={title1Ref} className="font-serif text-6xl md:text-[5.5rem] lg:text-[7rem] leading-[0.9] text-ivory mb-2">
            <span data-split>COME HOME</span>
          </h2>
          <h2 ref={title2Ref} className="font-serif italic text-6xl md:text-[5.5rem] lg:text-[7rem] leading-[0.9] text-bronze-light mb-12">
            <span data-split>to the Pinnacle.</span>
          </h2>

          <p className="cta-fade font-sans text-[0.95rem] font-light leading-relaxed text-ivory/60 max-w-xl mx-auto mb-16">
            Begin your journey to an extraordinary life above the city. 
            Speak with our residences specialists today.
          </p>

          <div className="cta-fade flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <button onClick={openModal} className="btn-bronze w-full sm:w-auto justify-center" data-magnetic>
              BOOK A PRIVATE VIEWING
            </button>
            <button onClick={openModal} className="btn-outline w-full sm:w-auto justify-center" data-magnetic>
              DOWNLOAD BROCHURE
            </button>
          </div>

          <div className="cta-fade mt-16 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <a
              href={`tel:${PHONE_TEL}`}
              onClick={() => trackEvent('contact_call', { location: 'cta_section' })}
              className="font-sans text-xs tracking-[0.2em] text-ivory/40 hover:text-bronze-light transition-colors"
            >
              CALL {PHONE_DISPLAY}
            </a>
            <span className="text-ivory/20 text-xs hidden sm:inline">·</span>
            <a
              href={`mailto:${EMAIL_ADDRESS}`}
              onClick={() => trackEvent('contact_email', { location: 'cta_section' })}
              className="font-sans text-xs tracking-[0.2em] text-ivory/40 hover:text-bronze-light transition-colors"
            >
              EMAIL {EMAIL_DISPLAY}
            </a>
          </div>
        </div>
      </section>

      {/* Enquiry Modal — Translucent backdrop showing the background luxury page */}
      <div 
        id="enquire-modal" 
        className="fixed inset-0 z-[9999] hidden flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md transition-all duration-300"
        onClick={(e) => e.target === e.currentTarget && closeModal()}
      >
        <div className="relative w-full max-w-lg bg-[#161614]/95 backdrop-blur-2xl border border-[rgba(201,169,110,0.3)] p-8 sm:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_50px_rgba(154,123,79,0.12)] rounded-sm overflow-hidden text-ivory animate-modal-in max-h-[92vh] overflow-y-auto">
          
          {/* Top golden accent line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-bronze-light to-transparent" />
          
          {/* Ambient lighting glows */}
          <div className="absolute -top-24 -right-24 w-56 h-56 bg-bronze/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-bronze/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close button with circular hover */}
          <button 
            onClick={closeModal}
            aria-label="Close modal"
            className="absolute top-5 right-5 sm:top-6 sm:right-6 w-10 h-10 rounded-full flex items-center justify-center text-ivory/50 hover:text-bronze-light hover:bg-white/[0.06] border border-transparent hover:border-bronze/30 transition-all duration-300"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path d="M1 1l18 18M19 1L1 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>

          {submitted ? (
            <div className="text-center py-10">
              <div className="w-12 h-px bg-bronze mx-auto mb-6" />
              <h3 className="font-serif text-3xl text-ivory mb-3">Thank you, {formData.name || 'Valued Guest'}.</h3>
              <p className="font-sans text-sm text-ivory/70 font-light leading-relaxed max-w-sm mx-auto mb-6">
                {submittedMethod === 'email' ? (
                  <>
                    Your enquiry was accepted by the email service for <span className="text-bronze-light">{EMAIL_DISPLAY}</span>.
                  </>
                ) : (
                  <>
                    Your WhatsApp enquiry has been initialized. Our residential specialist will respond promptly.
                  </>
                )}
              </p>
              <button
                onClick={closeModal}
                className="btn-bronze !py-3 !px-8 text-xs tracking-[0.2em]"
              >
                CLOSE WINDOW
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailSubmit} className="flex flex-col gap-5">
              <div>
                <span className="font-sans text-[9px] tracking-[0.35em] text-bronze-light uppercase block mb-2 font-medium">
                  JAYABHERI THE PINNACLE
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl text-ivory font-normal leading-tight">
                  Private Consultation
                </h3>
                <p className="font-sans text-xs text-ivory/50 font-light mt-1.5">
                  Request pricing, bespoke floor plans, and VIP site tour.
                </p>
              </div>

              {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-200 text-xs px-3 py-2 rounded">
                  {errorMessage}
                  {errorMessage.startsWith('Online email') && (
                    <a className="block underline mt-2" href={emailLink(
                      `Enquiry: Jayabheri The Pinnacle (${formData.interest || 'Residence'}) - ${formData.name}`,
                      buildLeadMessage()
                    )}>Open email draft</a>
                  )}
                </div>
              )}
              
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[10px] tracking-[0.2em] text-bronze-light/80 uppercase font-medium">
                  FULL NAME *
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Your Full Name"
                  className="w-full bg-white/[0.04] border-b border-ivory/20 px-3.5 py-2 text-ivory text-sm outline-none focus:border-bronze-light focus:bg-white/[0.08] transition-all duration-300 placeholder:text-ivory/25 rounded-t-sm"
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[10px] tracking-[0.2em] text-bronze-light/80 uppercase font-medium">
                  EMAIL ADDRESS *
                </label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="name@company.com"
                  className="w-full bg-white/[0.04] border-b border-ivory/20 px-3.5 py-2 text-ivory text-sm outline-none focus:border-bronze-light focus:bg-white/[0.08] transition-all duration-300 placeholder:text-ivory/25 rounded-t-sm"
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[10px] tracking-[0.2em] text-bronze-light/80 uppercase font-medium">
                  PHONE NUMBER *
                </label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full bg-white/[0.04] border-b border-ivory/20 px-3.5 py-2 text-ivory text-sm outline-none focus:border-bronze-light focus:bg-white/[0.08] transition-all duration-300 placeholder:text-ivory/25 rounded-t-sm"
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[10px] tracking-[0.2em] text-bronze-light/80 uppercase font-medium">
                  INTERESTED CONFIGURATION
                </label>
                <div className="relative">
                  <select
                    value={formData.interest}
                    onChange={(e) => setFormData(prev => ({ ...prev, interest: e.target.value }))}
                    className="w-full bg-white/[0.04] border-b border-ivory/20 px-3.5 py-2 text-ivory text-sm outline-none focus:border-bronze-light focus:bg-white/[0.08] transition-all duration-300 [&>option]:bg-[#181816] rounded-t-sm appearance-none cursor-pointer"
                  >
                    <option value="">Select Configuration (Optional)</option>
                    <option value="2BHK">2 BHK — 2,692 sq ft</option>
                    <option value="3.5BHK">3.5 BHK — 3,587–3,678 sq ft</option>
                    <option value="4.5BHK">4.5 BHK — 4,545–4,622 sq ft</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-bronze-light/60">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Email Submission & WhatsApp Route */}
              <div className="flex flex-col gap-2.5 mt-2">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="btn-bronze justify-center w-full !py-3.5 !text-xs tracking-[0.25em] shadow-[0_4px_25px_rgba(154,123,79,0.3)] hover:shadow-[0_4px_35px_rgba(201,169,110,0.5)] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  data-magnetic
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  {isSubmitting ? 'DELIVERING ENQUIRY...' : 'SUBMIT ENQUIRY VIA EMAIL'}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppSubmit}
                  className="btn-outline justify-center w-full !py-3 !text-xs tracking-[0.2em] transition-all duration-300 flex items-center gap-2 cursor-pointer hover:border-bronze-light"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.39a9.86 9.86 0 0 0 4.73 1.2h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.13-2.9-7A9.82 9.82 0 0 0 12.04 2zm5.8 14.08c-.24.68-1.42 1.32-1.95 1.36-.5.05-1.13.24-3.66-.77-3.08-1.21-5.05-4.34-5.2-4.55-.15-.2-1.24-1.66-1.24-3.16 0-1.5.79-2.24 1.07-2.55.28-.3.61-.38.81-.38.2 0 .41 0 .58.01.19.01.44-.07.69.53.24.6.83 2.07.9 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.07.13.07.73-.17 1.41z" />
                  </svg>
                  CONNECT ON WHATSAPP
                </button>
              </div>

              <div className="border-t border-ivory/10 pt-3 text-center">
                <p className="font-sans text-[10px] tracking-[0.1em] text-ivory/40">
                  Concierge Desk: <a href={`mailto:${EMAIL_ADDRESS}`} className="text-bronze-light hover:underline">{EMAIL_DISPLAY}</a>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
