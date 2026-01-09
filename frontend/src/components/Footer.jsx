import { Facebook, Instagram, Twitter, MapPin, Mail, Phone, ArrowRight } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="relative bg-black pt-20 pb-10 overflow-hidden border-t border-white/5">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-40 bg-accent/5 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
                    {/* Brand Section (4 cols) */}
                    <div className="lg:col-span-4 space-y-6">
                        <h3 className="text-3xl font-bold tracking-tighter text-white">
                            DistroZone<span className="text-accent">.</span>
                        </h3>
                        <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
                            Elevating urban fashion with premium quality materials and cutting-edge designs.
                            Curated for the modern individual who values style and substance.
                        </p>
                        <div className="flex space-x-3 pt-2">
                            <SocialLink href="#" icon={<Instagram size={18} />} label="Instagram" />
                            <SocialLink href="#" icon={<Twitter size={18} />} label="Twitter" />
                            <SocialLink href="#" icon={<Facebook size={18} />} label="Facebook" />
                        </div>
                    </div>

                    {/* Links Sections (2 cols each = 4 cols) */}
                    <div className="lg:col-span-2">
                        <h4 className="text-white font-semibold mb-6">Shop</h4>
                        <ul className="space-y-4">
                            <FooterLink href="#">New Arrivals</FooterLink>
                            <FooterLink href="#">Best Sellers</FooterLink>
                            <FooterLink href="#">Men's Collection</FooterLink>
                            <FooterLink href="#">Women's Collection</FooterLink>
                            <FooterLink href="#">Accessories</FooterLink>
                        </ul>
                    </div>

                    <div className="lg:col-span-2">
                        <h4 className="text-white font-semibold mb-6">Support</h4>
                        <ul className="space-y-4">
                            <FooterLink href="#">Order Status</FooterLink>
                            <FooterLink href="#">Shipping & Returns</FooterLink>
                            <FooterLink href="#">Size Guide</FooterLink>
                            <FooterLink href="#">FAQ</FooterLink>
                            <FooterLink href="#">Contact Us</FooterLink>
                        </ul>
                    </div>

                    {/* Contact (4 cols) */}
                    <div className="lg:col-span-4">
                        <h4 className="text-white font-semibold mb-6">Contact</h4>
                        <div className="space-y-4">
                            <ContactItem icon={<MapPin size={16} />} text="123 Fashion Street, Creative District, Jakarta 10000" />
                            <ContactItem icon={<Mail size={16} />} text="hello@distrozone.com" />
                            <ContactItem icon={<Phone size={16} />} text="+62 812 3456 7890" />
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 gap-4">
                    <p className="text-gray-500 text-xs text-center md:text-left">
                        &copy; {new Date().getFullYear()} DistroZone. All rights reserved.
                    </p>
                    <div className="flex space-x-6">
                        <a href="#" className="text-gray-500 hover:text-white text-xs transition-colors">Privacy Policy</a>
                        <a href="#" className="text-gray-500 hover:text-white text-xs transition-colors">Terms of Service</a>
                        <a href="#" className="text-gray-500 hover:text-white text-xs transition-colors">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

function SocialLink({ href, icon, label }) {
    return (
        <a
            href={href}
            aria-label={label}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:bg-accent hover:text-black hover:border-accent hover:scale-110 transition-all duration-300"
        >
            {icon}
        </a>
    );
}

function FooterLink({ href, children }) {
    return (
        <li>
            <a href={href} className="group flex items-center text-gray-400 hover:text-accent transition-colors text-sm">
                <span className="w-0 overflow-hidden group-hover:w-3 transition-all duration-300 opacity-0 group-hover:opacity-100 mr-0 group-hover:mr-2">
                    <ArrowRight size={12} />
                </span>
                {children}
            </a>
        </li>
    );
}

function ContactItem({ icon, text }) {
    return (
        <div className="flex items-center space-x-3 text-gray-400 text-sm group">
            <span className="p-2 bg-white/5 rounded-full text-accent group-hover:bg-accent group-hover:text-black transition-colors duration-300">
                {icon}
            </span>
            <span>{text}</span>
        </div>
    );
}
