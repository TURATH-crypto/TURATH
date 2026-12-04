import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './public-site.css'

export default function PublicSite({ onLogin }) {
  const [tab, setTab] = useState('all')
  const [projects, setProjects] = useState([])
  const [properties, setProperties] = useState([])
  const [ads, setAds] = useState([])
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    let live = true
    async function load() {
      const [work, homes, banners] = await Promise.all([
        supabase.from('portfolio_items').select('id,title,description,image_url,category,price,created_at').eq('status','published').order('created_at',{ascending:false}).limit(24),
        supabase.from('property_listings').select('id,title,description,image_url,address,property_type,deal_type,price_text,created_at').eq('status','published').order('created_at',{ascending:false}).limit(24),
        supabase.from('advertisements').select('id,company_name,title,description,image_url,target_url,placement').eq('status','published').lte('starts_at',new Date().toISOString()).gte('ends_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(8)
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
      <a className="public-brand" href="#top"><span className="public-mark">ت</span><span><b>TURATH</b><small>DEVELOPMENT</small></span></a>
      <nav><a href="#listings">المشروعات والعقارات</a><a href="#about">عن تراث</a><a href="#advertise">المساحات الإعلانية</a></nav>
      <button className="public-login" onClick={onLogin}>دخول الموظفين</button>
    </header>

    <section className="public-hero" id="top">
      <div className="public-hero-copy">
        <span className="public-kicker">TURATH DEVELOPMENT · REAL ESTATE & FINISHING</span>
        <h1>نصنع المساحات<br/><em>ونصنع الفرق.</em></h1>
        <p>اكتشف العقارات المتاحة وأعمال التشطيبات والمشروعات التي تقدمها تراث للتطوير.</p>
        <a className="public-primary" href="#listings">استكشف الأعمال <span>↙</span></a>
      </div>
      <div className="public-hero-visual">
        <div className="public-hero-frame"><div className="public-hero-sun"/><div className="public-hero-building"><i/><i/><i/><i/><i/><i/></div><div className="public-hero-caption">SPACES MADE FOR LIFE</div></div>
        <div className="public-hero-stamp">T<br/>R</div>
      </div>
      <div className="public-hero-foot"><span>01 / DISCOVER</span><span>عقارات · تشطيبات · تطوير</span><span>EST. TURATH GROUP</span></div>
    </section>

    {heroAd && <a className="public-ad-hero" href={heroAd.target_url || '#advertise'} target={heroAd.target_url ? '_blank' : undefined} rel="noreferrer">
      <span className="public-ad-tag">إعلان ممول</span>
      {heroAd.image_url && <img src={heroAd.image_url} alt={heroAd.company_name}/>}
      <span className="public-ad-copy"><small>{heroAd.company_name}</small><b>{heroAd.title}</b><span>{heroAd.description}</span></span><span className="public-ad-arrow">↗</span>
    </a>}

    <section className="public-listings" id="listings">
      <div className="public-section-head"><div><span className="public-kicker">THE TURATH COLLECTION</span><h2>اكتشف المتاح</h2><p>عقارات ومشروعات مختارة من تراث.</p></div>
        <div className="public-tabs"><button className={tab==='all'?'selected':''} onClick={()=>setTab('all')}>الكل</button><button className={tab==='properties'?'selected':''} onClick={()=>setTab('properties')}>العقارات</button><button className={tab==='work'?'selected':''} onClick={()=>setTab('work')}>التشطيبات</button></div>
      </div>
      {busy ? <div className="public-loading">جارٍ تحميل الأعمال...</div> : items.length ? <div className="public-cards">
        {items.map(item => <article className="public-card" key={item.kind+'-'+item.id}>
          <div className="public-card-image">{item.image_url ? <img src={item.image_url} alt={item.title}/> : <div className="public-image-placeholder">TURATH</div>}<span>{item.kind==='property'?'عقار متاح':item.category || 'أعمال تراث'}</span></div>
          <div className="public-card-body"><small>{item.kind==='property' ? [item.deal_type,item.property_type].filter(Boolean).join(' · ') : 'TURATH DEVELOPMENT'}</small><h3>{item.title}</h3><p>{item.address || item.description || 'تفاصيل المشروع متاحة عند التواصل.'}</p>{(item.price_text || item.price) && <b className="public-price">{item.price_text || Number(item.price).toLocaleString('ar-EG')+' جنيه'}</b>}</div>
        </article>)}
        {inlineAds.map(ad => <a className="public-inline-ad" href={ad.target_url || '#advertise'} target={ad.target_url ? '_blank' : undefined} rel="noreferrer" key={ad.id}><span>إعلان ممول · {ad.company_name}</span>{ad.image_url && <img src={ad.image_url} alt={ad.company_name}/>}<b>{ad.title}</b><small>{ad.description}</small><i>↗</i></a>)}
      </div> : <div className="public-empty"><b>نعمل على تحديث المعروض.</b><p>تابعنا قريباً لاكتشاف أحدث العقارات ومشروعات التشطيبات.</p></div>}
    </section>

    <section className="public-advertise" id="advertise">
      <div><span className="public-kicker">YOUR BRAND, OUR SPACE</span><h2>خلّي علامتك<br/>قدام جمهور جديد.</h2><p>مساحات إعلانية مميزة للشركات والعلامات التجارية على منصة TURATH DEVELOPMENT.</p></div>
      <div className="public-ad-box"><span>ADVERTISING SPACE</span><b>مساحتك الإعلانية هنا</b><small>ظهور احترافي داخل منصة تراث</small><a href="mailto:info@turath.com">استفسر عن المساحات <i>↗</i></a></div>
    </section>

    <section className="public-about" id="about"><span className="public-kicker">ABOUT TURATH</span><h2>من الفكرة إلى المساحة.</h2><p>تراث تجمع بين فرص العقارات وأعمال التشطيبات والتطوير، في منصة واحدة تسهّل اكتشاف المشروعات والتواصل بشأنها.</p></section>
    <footer className="public-footer"><a className="public-brand" href="#top"><span className="public-mark">ت</span><span><b>TURATH</b><small>DEVELOPMENT</small></span></a><span>© {new Date().getFullYear()} TURATH DEVELOPMENT</span><button onClick={onLogin}>دخول فريق العمل</button></footer>
  </main>
}
