import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './public-site.css'

const heroImage = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=88'

export default function PublicSite({ onLogin }) {
  const [tab, setTab] = useState('all')
  const [projects, setProjects] = useState([])
  const [properties, setProperties] = useState([])
  const [ads, setAds] = useState([])
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    let live = true
    async function load() {
      const now = new Date().toISOString()
      const [work, homes, banners] = await Promise.all([
        supabase.from('portfolio_items').select('id,title,description,image_url,category,price,created_at').eq('status','published').order('created_at',{ascending:false}).limit(24),
        supabase.from('property_listings').select('id,title,description,image_url,address,property_type,deal_type,price_text,created_at').eq('status','published').order('created_at',{ascending:false}).limit(24),
        supabase.from('advertisements').select('id,company_name,title,description,image_url,target_url,placement').eq('status','published').lte('starts_at',now).gte('ends_at',now).order('created_at',{ascending:false}).limit(8)
      ])
      if (!live) return
      setProjects(work.data || [])
      setProperties(homes.data || [])
      setAds(banners.data || [])
      setBusy(false)
    }
    load()
    return () => { live = false }
  }, [])

  const items = [
    ...(tab !== 'properties' ? projects.map(x => ({...x, kind:'work'})) : []),
    ...(tab !== 'work' ? properties.map(x => ({...x, kind:'property'})) : [])
  ]
  const heroAd = ads.find(x => x.placement === 'hero') || ads[0]
  const inlineAds = ads.filter(x => x.id !== heroAd?.id)

  return <main className="public-site" dir="rtl">
    <header className="public-nav">
      <a className="public-brand" href="#top" aria-label="TURATH DEVELOPMENT"><span className="public-mark">ت</span><span><b>TURATH</b><small>DEVELOPMENT</small></span></a>
      <nav><a href="#listings">العقارات والمشروعات</a><a href="#about">من نحن</a><a href="#advertise">للإعلان معنا</a></nav>
      <button className="public-login" onClick={onLogin}>بوابة الموظفين <span>↗</span></button>
    </header>

    <section className="public-hero" id="top">
      <img className="public-hero-photo" src={heroImage} alt="تصميم معماري معاصر" />
      <div className="public-hero-shade"/>
      <div className="public-hero-content">
        <span className="public-kicker"><i/> TURATH DEVELOPMENT · REAL ESTATE & FINISHING</span>
        <h1>مساحات تلهمك.<br/><em>وفرص تستحقها.</em></h1>
        <p>نقدّم لك فرصاً عقارية مختارة وأعمال تشطيبات تنبض بالتفاصيل، برؤية تجمع بين الجودة والقيمة.</p>
        <div className="public-hero-actions"><a className="public-primary" href="#listings">اكتشف مشروعاتنا <span>←</span></a><a className="public-secondary" href="#about">اكتشف تراث</a></div>
      </div>
      <div className="public-hero-side"><span>01</span><i/><small>BUILDING<br/>BETTER SPACES</small></div>
      <div className="public-hero-bottom"><span>REAL ESTATE</span><span>INTERIOR FINISHING</span><span>DEVELOPMENT</span><span>EGYPT</span></div>
    </section>

    <section className="public-intro-strip"><div><b>خبرة في التفاصيل</b><span>من اختيار الفرصة إلى اكتمال المساحة</span></div><div><b>عقارات وتشطيبات</b><span>حلول متنوعة تحت سقف واحد</span></div><div><b>رؤية تراث</b><span>جودة تليق بطموحك</span></div></section>

    {heroAd && <a className="public-ad-hero" href={heroAd.target_url || '#advertise'} target={heroAd.target_url ? '_blank' : undefined} rel="noreferrer">
      <span className="public-ad-tag">مساحة إعلانية · برعاية</span>
      {heroAd.image_url && <img src={heroAd.image_url} alt={heroAd.company_name}/>}
      <span className="public-ad-copy"><small>{heroAd.company_name}</small><b>{heroAd.title}</b><span>{heroAd.description}</span></span><span className="public-ad-arrow">↗</span>
    </a>}

    <section className="public-listings" id="listings">
      <div className="public-section-head"><div><span className="public-kicker">SELECTED FOR YOU</span><h2>اكتشف أعمالنا</h2><p>مساحات وفرص ومشروعات مختارة بعناية.</p></div>
        <div className="public-tabs"><button className={tab==='all'?'selected':''} onClick={()=>setTab('all')}>الكل <span>({projects.length+properties.length})</span></button><button className={tab==='properties'?'selected':''} onClick={()=>setTab('properties')}>عقارات <span>({properties.length})</span></button><button className={tab==='work'?'selected':''} onClick={()=>setTab('work')}>تشطيبات <span>({projects.length})</span></button></div>
      </div>
      {busy ? <div className="public-loading">جارٍ تحميل المشروعات...</div> : items.length ? <div className="public-cards">
        {items.map((item,index) => <article className="public-card" key={item.kind+'-'+item.id}>
          <div className="public-card-image">{item.image_url ? <img src={item.image_url} alt={item.title}/> : <img src={item.kind==='property'?'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80':'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80'} alt="مشروع تراث"/>}<span>{item.kind==='property'?'فرصة عقارية':item.category || 'تشطيبات تراث'}</span><b className="public-card-number">{String(index+1).padStart(2,'0')}</b></div>
          <div className="public-card-body"><small>{item.kind==='property' ? [item.deal_type,item.property_type].filter(Boolean).join(' · ') : 'TURATH DEVELOPMENT'}</small><h3>{item.title}</h3><p>{item.address || item.description || 'تفاصيل المشروع متاحة عند التواصل.'}</p>{(item.price_text || item.price) && <b className="public-price">{item.price_text || Number(item.price).toLocaleString('ar-EG')+' جنيه'}</b>}<span className="public-card-link">اكتشف التفاصيل <i>↗</i></span></div>
        </article>)}
        {inlineAds.map(ad => <a className="public-inline-ad" href={ad.target_url || '#advertise'} target={ad.target_url ? '_blank' : undefined} rel="noreferrer" key={ad.id}>{ad.image_url && <img src={ad.image_url} alt={ad.company_name}/>}<span className="public-inline-label">شريك تراث · إعلان</span><b>{ad.title}</b><small>{ad.description}</small><i>↗</i></a>)}
      </div> : <div className="public-empty"><b>نعمل على تجهيز اختيارات جديدة لك.</b><p>تابعنا قريباً لاكتشاف أحدث العقارات ومشروعات التشطيبات.</p></div>}
    </section>

    <section className="public-feature">
      <div className="public-feature-image"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt="تصميم داخلي راق"/></div>
      <div className="public-feature-copy"><span className="public-kicker">THE TURATH APPROACH</span><h2>التفاصيل الصغيرة<br/>تصنع الفرق الكبير.</h2><p>نؤمن أن كل مساحة تبدأ بفكرة واضحة، وتكتمل باختيار صحيح وتنفيذ متقن. لذلك نهتم بالتفاصيل في كل خطوة.</p><a href="#listings">شاهد أعمال تراث <i>←</i></a></div>
    </section>

    <section className="public-advertise" id="advertise">
      <div><span className="public-kicker">GROW WITH TURATH</span><h2>علامتك التجارية<br/><em>في المكان الصحيح.</em></h2><p>اعرض خدمات شركتك أمام جمهور مهتم بالعقارات والتطوير والتشطيبات من خلال مساحات إعلانية مميزة على منصة تراث.</p><a href="mailto:">استفسر عن المساحات الإعلانية <i>↗</i></a></div>
      <div className="public-ad-box"><span>PARTNER WITH US</span><b>مساحتك الإعلانية<br/>تبدأ من هنا.</b><small>ظهور مميز · جمهور مستهدف · حضور احترافي</small><i>ADVERTISING OPPORTUNITIES / TURATH</i></div>
    </section>

    <section className="public-about" id="about"><span className="public-kicker">ABOUT TURATH DEVELOPMENT</span><h2>نطوّر المساحات<br/><em>ونرتقي بالتجربة.</em></h2><p>تراث للتطوير تجمع بين العقارات والتشطيبات ورؤية متكاملة للمساحات. نعمل على تقديم فرص واضحة وأعمال تعكس اهتمامنا بالجودة والتفاصيل.</p></section>
    <footer className="public-footer"><a className="public-brand" href="#top"><span className="public-mark">ت</span><span><b>TURATH</b><small>DEVELOPMENT</small></span></a><span>© {new Date().getFullYear()} TURATH DEVELOPMENT · ALL RIGHTS RESERVED</span><button onClick={onLogin}>دخول فريق العمل ↗</button></footer>
  </main>
}
