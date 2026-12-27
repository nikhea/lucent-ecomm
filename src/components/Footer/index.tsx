import type { Footer } from '@/payload-types'

import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'
import { ShoppingBag } from 'lucide-react'
import { CMSLink } from '@/components/Link'
import { Newsletter } from './Newsletter'

function Facebook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  )
}

function Twitter({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.23l-4.88-6.38L6.4 22H3.3l7.24-8.28L2.5 2h6.39l4.41 5.84L18.9 2Zm-1.1 18h1.72L7.4 3.93H5.55L17.8 20Z" />
    </svg>
  )
}

function Instagram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

export async function Footer() {
  const footer = (await getCachedGlobal('footer', 1)()) as Footer

  const rawBrand = (footer as any).brandName || 'LUCENT'
  const brandName = typeof rawBrand === 'string' ? rawBrand.replaceAll('EcommerceKit', 'LUCENT') : rawBrand
  const description = (footer as any).description || 'Discover premium products with exceptional quality and modern design. Your satisfaction is our priority.'
  const newsletter = (footer as any).newsletter || { title: 'Subscribe to our newsletter', placeholder: 'Enter your email', buttonLabel: 'Subscribe' }
  const quickLinksTitle = (footer as any).quickLinksTitle || 'Quick Links'
  const quickLinks = (footer as any).quickLinks?.length
    ? (footer as any).quickLinks
    : [
        { id: '1', link: { label: 'About Us', url: '/about-us' } },
        { id: '2', link: { label: 'Contact', url: '/contact' } },
        { id: '3', link: { label: 'FAQ', url: '/faq' } },
      ]
  const legalTitle = (footer as any).legalTitle || 'Legal'
  const legalLinks = (footer as any).legalLinks?.length
    ? (footer as any).legalLinks
    : [
        { id: '1', link: { label: 'Privacy Policy', url: '/privacy-policy' } },
        { id: '2', link: { label: 'Terms of Service', url: '/terms-of-service' } },
        { id: '3', link: { label: 'Returns', url: '/returns' } },
  ]
  const socialLinks = (footer as any).socialLinks || [
    { id: '1', platform: 'facebook', url: '#' },
    { id: '2', platform: 'twitter', url: '#' },
    { id: '3', platform: 'instagram', url: '#' },
  ]
  const rawCopyright = (footer as any).copyright || `© ${new Date().getFullYear()} LUCENT. All rights reserved.`
  const copyright = typeof rawCopyright === 'string' ? rawCopyright.replaceAll('EcommerceKit', 'LUCENT') : rawCopyright

  const iconMap: Record<string, React.ReactNode> = {
    facebook: <Facebook className="h-5 w-5" />,
    twitter: <Twitter className="h-5 w-5" />,
    instagram: <Instagram className="h-5 w-5" />,
  }

  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-black">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.7fr_0.7fr] gap-10 items-start">
          <div className="flex flex-col gap-4 max-w-[520px]">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white dark:bg-white dark:text-black">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold">{brandName}</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>

            <div className="mt-2">
              <div className="text-sm font-semibold mb-3">{newsletter.title}</div>
              <Newsletter placeholder={newsletter.placeholder} buttonLabel={newsletter.buttonLabel} />
            </div>

            <div className="flex gap-4 mt-2 text-muted-foreground">
              {socialLinks.map((s: any) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-green-600 transition-colors">
                  {iconMap[s.platform] || <Facebook className="h-5 w-5" />}
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold mb-4">{quickLinksTitle}</div>
            <ul className="flex flex-col gap-3">
              {quickLinks.slice(0, 4).map((item: any) => (
                <li key={item.id}>
                  <CMSLink {...item.link} className="text-sm text-muted-foreground hover:text-green-600 transition-colors" />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold mb-4">{legalTitle}</div>
            <ul className="flex flex-col gap-3">
              {legalLinks.slice(0, 3).map((item: any) => (
                <li key={item.id}>
                  <CMSLink {...item.link} className="text-sm text-muted-foreground hover:text-green-600 transition-colors" />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-neutral-200 dark:border-neutral-700 pt-6">
          <p className="text-center text-sm text-muted-foreground">{copyright}</p>
        </div>
      </div>
    </footer>
  )
}
