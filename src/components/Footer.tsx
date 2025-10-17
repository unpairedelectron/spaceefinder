import Link from 'next/link';
import { Heart, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, ExternalLink } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: 'Platform',
      links: [
        { label: 'Explore Spaces', href: '/spaces' },
        { label: 'Telehealth', href: '/telehealth' },
        { label: 'Community Forums', href: '/community' },
        { label: 'Support Groups', href: '/support-groups' },
        { label: 'Crisis Support', href: '/crisis-support' },
      ]
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/about' },
        { label: 'Our Mission', href: '/mission' },
        { label: 'Careers', href: '/careers' },
        { label: 'Press Kit', href: '/press' },
        { label: 'Contact Us', href: '/contact' },
      ]
    },
    {
      title: 'Resources',
      links: [
        { label: 'Help Center', href: '/help' },
        { label: 'Accessibility', href: '/accessibility' },
        { label: 'Safety Guidelines', href: '/safety' },
        { label: 'Provider Resources', href: '/providers' },
        { label: 'Blog', href: '/blog' },
      ]
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Cookie Policy', href: '/cookies' },
        { label: 'HIPAA Compliance', href: '/hipaa' },
        { label: 'Data Protection', href: '/data-protection' },
      ]
    },
  ];

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com/safespacefinder', label: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com/safespacefinder', label: 'Twitter' },
    { icon: Instagram, href: 'https://instagram.com/safespacefinder', label: 'Instagram' },
    { icon: Linkedin, href: 'https://linkedin.com/company/safespacefinder', label: 'LinkedIn' },
  ];

  const emergencyResources = [
    { label: '988 Suicide & Crisis Lifeline', value: '988' },
    { label: 'Crisis Text Line', value: 'Text HOME to 741741' },
    { label: 'Trevor Project (LGBTQ+)', value: '1-866-488-7386' },
  ];

  return (
    <footer className="bg-gradient-to-br from-gray-50 to-blue-50 border-t border-gray-200 mt-auto">
      {/* Emergency Banner */}
      <div className="bg-red-50 border-b border-red-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" />
            <div>
              <h3 className="text-sm font-semibold text-red-900 mb-2">
                Crisis? You're Not Alone
              </h3>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-red-800">
                {emergencyResources.map((resource, index) => (
                  <span key={index} className="whitespace-nowrap">
                    <strong>{resource.label}:</strong> {resource.value}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center space-x-2 group mb-4">
              <Heart className="w-8 h-8 text-blue-600 group-hover:text-blue-700 transition-colors" fill="currentColor" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Safe Space Finder
              </span>
            </Link>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              Connecting underrepresented communities with inclusive, accessible, and welcoming spaces.
              Building a safer, more accepting world together.
            </p>

            {/* Contact Info */}
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600" />
                <a href="mailto:hello@safespacefinder.com" className="hover:text-blue-600 transition-colors">
                  hello@safespacefinder.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-600" />
                <a href="tel:+1234567890" className="hover:text-blue-600 transition-colors">
                  +1 (234) 567-890
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <span>123 Inclusive Ave, Diversity City, DC 12345</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-all"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-gray-600 hover:text-blue-600 transition-colors text-sm inline-flex items-center gap-1 group"
                    >
                      {link.label}
                      <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Stay Connected
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Get updates on new safe spaces, community events, and resources.
            </p>
            <form className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                aria-label="Email for newsletter"
              />
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-600">
            <p>
              &copy; {currentYear} Safe Space Finder. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link href="/privacy" className="hover:text-blue-600 transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-blue-600 transition-colors">
                Terms
              </Link>
              <Link href="/accessibility" className="hover:text-blue-600 transition-colors">
                Accessibility
              </Link>
              <Link href="/sitemap" className="hover:text-blue-600 transition-colors">
                Sitemap
              </Link>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-900">Made with</span>
              <Heart className="w-4 h-4 text-red-500" fill="currentColor" />
              <span className="text-gray-900">for everyone</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
