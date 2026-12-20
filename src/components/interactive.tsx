'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Menu, Search, BookOpen, X } from 'lucide-react';
import { categories, ebooks, guides } from '@/data/catalog';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 24); onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); return () => window.removeEventListener('scroll', onScroll); }, []);
  const links = [['Home','/#home'],['Free Guides','/#free-guides'],['E-books','/ebooks'],['Bundles','/#bundles'],['My Library','/library']];
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}><div className="container header-inner">
    <Link href="/#home" className="wordmark" aria-label="Praveena Hub home"><span className="brand-symbol">P<span>.</span></span><span>PRAVEENA<br /><b>HUB</b></span></Link>
    <nav className="desktop-nav" aria-label="Main navigation">{links.map(([label,href]) => <Link key={label} href={href}>{label}</Link>)}</nav>
    <div className="header-actions"><Link href="/#search" aria-label="Go to search"><Search size={20}/></Link><Link href="/ebooks" aria-label="Explore e-books"><BookOpen size={20}/></Link><Link className="signin" href="/library">My Library <ArrowRight size={15}/></Link><button type="button" className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div>
  </div>{menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{links.map(([label,href]) => <Link key={label} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowRight size={17}/></Link>)}</nav>}</header>;
}

export function SearchBox() {
  const [value,setValue] = useState('');
  const [focused,setFocused] = useState(false);
  const query = value.trim().toLowerCase();
  const results = query ? [...guides,...ebooks].filter(item => `${item.title} ${item.category}`.toLowerCase().includes(query)) : [];
  return <div className="search-wrap" id="search"><div className="search-field"><Search size={21} aria-hidden="true"/><label className="sr-only" htmlFor="catalog-search">Search business ideas and e-books</label><input id="catalog-search" value={value} onChange={e => setValue(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)} placeholder="Search business ideas, e-books..." autoComplete="off" />{value && <button type="button" onClick={() => setValue('')} aria-label="Clear search"><X size={18}/></button>}<span className="search-shortcut">EXPLORE</span></div>
  {focused && query && <div className="search-results" role="status">{results.length ? results.map(item => <Link key={item.title} href={'slug' in item ? `/checkout/${item.slug}` : '#free-guides'} onMouseDown={e => e.preventDefault()} onClick={() => setFocused(false)}><span>{item.title}</span><small>{item.kind}</small></Link>) : <p>No matching titles yet. Try a category below.</p>}</div>}
  <div className="search-topics"><span>Explore by interest</span>{categories.slice(0,4).map(category => <Link key={category} href="#categories">{category}</Link>)}</div></div>;
}
