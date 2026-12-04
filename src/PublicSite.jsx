import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import './public-site.css'

const demoProperties = [
  { id:'demo-p1', kind:'property', title:'فيلا عصرية بتصميم راقٍ', description:'نموذج تجريبي لعرض العقارات المتاحة للبيع أو الإيجار.', address:'عرض تجريبي · قابل للاستبدال', deal_type:'بيع', property_type:'سكني', image_url:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85', demo:true },
  { id:'demo-p2', kind:'property', title:'وحدة إدارية بموقع مميز', description:'نموذج تجريبي لعرض الوحدات التجارية والإدارية.', address:'عرض تجريبي · قابل للاستبدال', deal_type:'إيجار', property_type:'إداري', image_url:'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85', demo:true },
  { id:'demo-p3', kind:'property', title:'فرصة استثمار عقاري', description:'نموذج تجريبي لعرض فرص الشراكة والاستثمار.', address:'عرض تجريبي · قابل للاستبدال', deal_type:'شراكة', property_type:'تجاري', image_url:'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85', demo:true }
]
export default function PublicSite({ onLogin, logo, background }) {
  const [properties, setProperties] = useState([])
  const [ads, setAds] = useState([])
  const [finishingWorks, setFinishingWorks] = useState([])
  const [mediaWorks, setMediaWorks] = useState([])
  const [loadError, setLoadError] = useState('')
  const [branding, setBranding] = useState(null)
  const [busy, setBusy] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let live = true
    async function load() {
      const now = new Date().toISOString()
      const [homes, banners, works, brand] = await Promise.all([
        supabase.from('property_listings').select('id,title,description,image_url,address,property_type,deal_type,price_text,created_at').eq('status','published').order('created_at',{ascending:false}).limit(30),
        supabase.from('advertisements').select('id,company_name,title,description,image_url,target_url,placement').eq('status','published').lte('starts_at',now).gte('ends_at',now).order('created_at',{ascending:false}).limit(8),
        supabase.from('portfolio_items').select('id,title,description,image_url,category,price,status,created_at').eq('status','published').order('created_at',{ascending:false}).limit(60),
        supabase.from('site_settings').select('logo_url,background_url').eq('id',1).maybeSingle()
      ])
      if (!live) return
      const failed = [homes,banners,works,brand].find(result => result.error)
      setLoadError(failed?.error?.message || '')
      setProperties(homes.data || [])
      setAds(banners.data || [])
      setFinishingWorks((works.data || []).filter(item => item.category !== 'ميديا'))
      setMediaWorks((works.data || []).filter(item => item.category === 'ميديا'))
      setBranding(brand.data || null)
      setBusy(false)
    }
    load()
    return () => { live = false }
  }, [])

  const shownProperties = properties.map(x=>({...x,kind:'property'}))
  const siteLogo = branding?.logo_url || logo
  const siteBackground = branding?.background_url || background
  const visibleFinishingWorks = finishingWorks
  const heroAd = ads.find(x => x.placement === 'hero') || ads[0]
  const inlineAds = ads.filter(x => x.id !== heroAd?.id)

  function jump(id) {
    document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'})
  }
  function ProjectCard({item,index}) {
    return <button type="button" className="public-card public-card-button" onClick={() => setSelected(item)}>
      <div className="public-card-image">
        <img src={item.image_url || demoProperties[0].image_url} alt={item.title}/>
        <span>{item.demo ? 'عرض تجريبي' : item.kind==='property' ? 'عقار' : item.category || 'تشطيبات'}</span>
        <b className="public-card-number">{String(index+1).padStart(2,'0')}</b>
      </div>
      <div className="public-card-body">
        <small>{item.kind==='property' ? [item.deal_type,item.property_type].filter(Boolean).join(' · ') || 'فرصة عقارية' : 'TURATH DEVELOPMENT'}</small>
        <h3>{item.title}</h3><p>{item.address || item.description || 'تفاصيل العمل متاحة عند التواصل.'}</p>
        {(item.price_text || item.price) && <b className="public-price">{item.price_text || Number(item.price).toLocaleString('ar-EG')+' جنيه'}</b>}
        <span className="public-card-link">عرض التفاصيل <i>↗</i></span>
      </div>
    </button>
  }
  function Cards({items}) {
    if (busy) return <div className="public-loading">جارٍ تحميل المحتوى...</div>
    return <div className="public-cards">{items.map((item,index)=><ProjectCard item={item} index={index} key={item.kind+'-'+item.id}/>)}</div>
  }

  return <main className="public-site" dir="rtl">
    <header className="public-nav">
      <button className="public-brand" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} aria-label="الرئيسية">{siteLogo ? <img className="public-brand-logo" src={siteLogo} alt="شعار تراث"/> : <span className="public-mark">ت</span>}<span><b>TURATH</b><small>DEVELOPMENT</small></span></button>
      <nav><button onClick={()=>jump('home')}>الرئيسية</button><button onClick={()=>jump('finishing')}>التشطيبات</button><button onClick={()=>jump('properties')}>العقارات</button><button onClick={()=>jump('about')}>عن تراث</button><button onClick={()=>jump('contact')}>تواصل معنا</button></nav>
      <button className="public-login" onClick={onLogin}>إدارة الموقع <span>↗</span></button>
    </header>

    <section className="public-hero" id="home">
      <img className="public-hero-photo" src={siteBackground || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=88"} alt="مشروعات معمارية معاصرة"/>
      <div className="public-hero-shade"/>
      <div className="public-hero-content"><span className="public-kicker"><i/> TURATH DEVELOPMENT · REAL ESTATE & FINISHING</span>
        <h1>نصمم وننفذ.<br/><em>ونصنع مساحات.</em></h1>
        <p>التشطيبات والتصميم الداخلي وتنفيذ المشروعات بخبرة تراث، إلى جانب العقارات وفرص الاستثمار.</p>
        <div className="public-hero-actions"><button className="public-primary" onClick={()=>jump('finishing')}>اكتشف أعمال التشطيبات <span>←</span></button><button className="public-secondary" onClick={()=>jump('properties')}>العقارات المتاحة</button></div>
      </div>
      <div className="public-hero-side"><span>01</span><i/><small>BUILDING<br/>BETTER SPACES</small></div>
      <div className="public-hero-bottom"><span>REAL ESTATE</span><span>INTERIOR FINISHING</span><span>DEVELOPMENT</span><span>EGYPT</span></div>
    </section>

    <section className="public-intro-strip"><div><b>عقارات مختارة</b><span>بيع · إيجار · شراكة</span></div><div><b>تطوير عقاري</b><span>فرص مختارة وخدمات متكاملة</span></div><div><b>رؤية تراث</b><span>جودة تليق بطموحك</span></div></section>
    {heroAd ? <a className="public-ad-hero" href={heroAd.target_url || '#contact'} target={heroAd.target_url?'_blank':undefined} rel="noreferrer"><span className="public-ad-tag">مساحة إعلانية · برعاية</span>{heroAd.image_url&&<img src={heroAd.image_url} alt={heroAd.company_name}/>}<span className="public-ad-copy"><small>{heroAd.company_name}</small><b>{heroAd.title}</b><span>{heroAd.description}</span></span><span className="public-ad-arrow">↗</span></a> : <section className="public-ad-placeholder"><span>مساحة إعلانية متاحة</span><b>اعرض علامتك التجارية على منصة تراث</b><small>للاستفسار عن حجز المساحة الإعلانية تواصل مع إدارة الشركة.</small></section>}

    <section className="public-listings public-finishing" id="finishing"><div className="public-section-head"><div><span className="public-kicker">INTERIOR FINISHING</span><h2>التشطيبات والتصميم الداخلي</h2><p>خدمات التصميم والتنفيذ والتشطيب من تراث.</p></div></div>{visibleFinishingWorks.length ? <div className="public-cards">{visibleFinishingWorks.map((item,index)=><article className="public-card" key={item.id}><div className="public-card-image"><img src={item.image_url || demoProperties[0].image_url} alt={item.title}/><span>{item.category||'تشطيبات'}</span><b className="public-card-number">{String(index+1).padStart(2,'0')}</b></div><div className="public-card-body"><small>TURATH DEVELOPMENT</small><h3>{item.title}</h3><p>{item.description||'تفاصيل العمل متاحة عند التواصل.'}</p>{item.price&&<b className="public-price">{Number(item.price).toLocaleString('ar-EG')} جنيه</b>}</div></article>)}</div> : <div className="public-ad-placeholder"><span>خدمات التشطيبات</span><b>قريباً نعرض أحدث أعمال تراث في التشطيب والتصميم الداخلي</b><small>يمكنك التواصل معنا لطلب معاينة أو عرض سعر.</small><button className="public-primary" onClick={()=>jump('contact')}>اطلب عرض سعر ↗</button></div>}</section>

    {mediaWorks.length > 0 && <section className="public-listings public-media-section" id="media">
      <div className="public-section-head"><div><span className="public-kicker">TURATH MEDIA</span><h2>الميديا وأعمالنا</h2><p>لقطات من أعمال تراث ومحتواها الإعلامي.</p></div></div>
      <div className="public-cards">{mediaWorks.map((item,index)=><article className="public-card" key={item.id}>
        <div className="public-card-image">{/\.(mp4|webm|mov)(\?|$)/i.test(item.image_url || '') ? <video src={item.image_url} controls playsInline preload="metadata" aria-label={item.title}/> : <img src={item.image_url || demoProperties[0].image_url} alt={item.title}/>}<span>ميديا</span><b className="public-card-number">{String(index+1).padStart(2,'0')}</b></div>
        <div className="public-card-body"><small>TURATH DEVELOPMENT</small><h3>{item.title}</h3><p>{item.description || 'من أعمال ومحتوى تراث.'}</p></div>
      </article>)}</div>
    </section>}
    <section className="public-listings" id="properties">
      <div className="public-section-head"><div><span className="public-kicker">REAL ESTATE</span><h2>العقارات المتاحة</h2><p>عقارات للبيع والإيجار وفرص الشراكة.</p></div></div>
      {loadError && <div className="public-loading">تعذر تحميل بعض بيانات الموقع: {loadError}</div>}
      <Cards items={shownProperties}/>
    </section>
    {inlineAds.length>0&&<section className="public-partners"><span className="public-kicker">OUR PARTNERS</span><h2>شركاء النجاح</h2><div className="public-partner-grid">{inlineAds.map(ad=><a href={ad.target_url||'#contact'} target={ad.target_url?'_blank':undefined} rel="noreferrer" key={ad.id}>{ad.image_url&&<img src={ad.image_url} alt={ad.company_name}/>}<small>شريك تراث · إعلان</small><b>{ad.title}</b><span>{ad.description}</span></a>)}</div></section>}

    <section className="public-feature" id="about"><div className="public-feature-image"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt="تصميم داخلي راق"/></div><div className="public-feature-copy"><span className="public-kicker">THE TURATH APPROACH</span><h2>التفاصيل الصغيرة<br/>تصنع الفرق الكبير.</h2><p>من اختيار العقار المناسب إلى تنفيذ التشطيبات، نهتم بأن تكون كل خطوة واضحة وكل تفصيلة في مكانها.</p><button onClick={()=>jump('contact')}>تواصل مع تراث <i>←</i></button></div></section>

    <section className="public-contact-content public-home-contact" id="contact"><div><span className="public-kicker">CONTACT TURATH</span><h2>خلّينا نبدأ خطوتك القادمة.</h2><p>للاستفسار عن العقارات أو فرص التعاون والإعلان، تواصل مع فريق تراث.</p><button className="public-primary" onClick={onLogin}>تواصل مع فريق الشركة ↗</button></div><div className="public-contact-note"><b>مساحات إعلانية للشركات</b><p>نوفر مساحات إعلانية للشركات والعلامات التجارية ذات الصلة بالعقارات والتشطيبات.</p><span>إدارة الإعلانات متاحة من بوابة إدارة الموقع.</span></div></section>

    <footer className="public-footer"><button className="public-brand" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>{siteLogo ? <img className="public-brand-logo" src={siteLogo} alt="شعار تراث"/> : <span className="public-mark">ت</span>}<span><b>TURATH</b><small>DEVELOPMENT</small></span></button><div className="public-footer-links"><button onClick={()=>jump('properties')}>العقارات</button><button onClick={()=>jump('about')}>عن تراث</button><button onClick={()=>jump('contact')}>تواصل معنا</button></div><span>© {new Date().getFullYear()} TURATH DEVELOPMENT · ALL RIGHTS RESERVED</span><button className="footer-login" onClick={onLogin}>إدارة الموقع ↗</button></footer>

    {selected && <div className="public-detail-backdrop" onClick={()=>setSelected(null)}><section className="public-detail-modal" onClick={e=>e.stopPropagation()}><button className="public-detail-close" onClick={()=>setSelected(null)}>×</button><img src={selected.image_url} alt={selected.title}/><div><span className="public-kicker">{selected.demo?'نموذج تجريبي':'TURATH REAL ESTATE'}</span><h2>{selected.title}</h2><p>{selected.description || selected.address || 'للاستفسار عن التفاصيل، تواصل مع فريق تراث.'}</p>{selected.address&&<small>{selected.address}</small>}{(selected.price_text||selected.price)&&<b className="public-price">{selected.price_text||Number(selected.price).toLocaleString('ar-EG')+' جنيه'}</b>}<button className="public-primary" onClick={()=>{setSelected(null);jump('contact')}}>استفسر عن التفاصيل ↗</button></div></section></div>}
  </main>
}
