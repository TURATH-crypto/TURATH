import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import './public-site.css'

const heroImage = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=88'
const pages = [
  ['home','الرئيسية'],['properties','العقارات'],['work','التشطيبات'],['about','من نحن'],['contact','تواصل معنا']
]

export default function PublicSite({ onLogin, logo }) {
  const [page, setPage] = useState('home')
  const [projects, setProjects] = useState([])
  const [properties, setProperties] = useState([])
  const [ads, setAds] = useState([])
  const [busy, setBusy] = useState(true)
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('all')

  useEffect(() => {
    let live = true
    async function load() {
      const now = new Date().toISOString()
      const [work, homes, banners] = await Promise.all([
        supabase.from('portfolio_items').select('id,title,description,image_url,category,price,created_at').eq('status','published').order('created_at',{ascending:false}).limit(30),
        supabase.from('property_listings').select('id,title,description,image_url,address,property_type,deal_type,price_text,created_at').eq('status','published').order('created_at',{ascending:false}).limit(30),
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

  const allItems = useMemo(() => [
    ...properties.map(x => ({...x, kind:'property'})),
    ...projects.map(x => ({...x, kind:'work'}))
  ], [properties, projects])
  const heroAd = ads.find(x => x.placement === 'hero') || ads[0]
  const inlineAds = ads.filter(x => x.id !== heroAd?.id)

  function navigate(next) {
    setPage(next)
    setSelected(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function ProjectCard({item, index}) {
    return <button type="button" className="public-card public-card-button" key={item.kind+'-'+item.id} onClick={() => setSelected(item)}>
      <div className="public-card-image">
        <img src={item.image_url || (item.kind === 'property' ? 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85' : 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85')} alt={item.title}/>
        <span>{item.kind==='property' ? 'عقار' : item.category || 'تشطيبات'}</span>
        <b className="public-card-number">{String(index+1).padStart(2,'0')}</b>
      </div>
      <div className="public-card-body">
        <small>{item.kind==='property' ? [item.deal_type,item.property_type].filter(Boolean).join(' · ') || 'فرصة عقارية' : 'TURATH DEVELOPMENT'}</small>
        <h3>{item.title}</h3>
        <p>{item.address || item.description || 'تفاصيل المشروع متاحة عند التواصل.'}</p>
        {(item.price_text || item.price) && <b className="public-price">{item.price_text || Number(item.price).toLocaleString('ar-EG')+' جنيه'}</b>}
        <span className="public-card-link">عرض التفاصيل <i>↗</i></span>
      </div>
    </button>
  }

  function Cards({items}) {
    if (busy) return <div className="public-loading">جارٍ تحميل المحتوى...</div>
    if (!items.length) return <div className="public-empty"><b>نعمل على إضافة مشروعات جديدة.</b><p>تابعنا قريباً للاطلاع على أحدث أعمال تراث.</p></div>
    return <div className="public-cards">{items.map((item,index)=><ProjectCard item={item} index={index} key={item.kind+'-'+item.id}/>)}</div>
  }

  return <main className="public-site" dir="rtl">
    <header className="public-nav">
      <button className="public-brand" onClick={()=>navigate('home')} aria-label="الرئيسية">{logo ? <img className="public-brand-logo" src={logo} alt="شعار تراث"/> : <span className="public-mark">ت</span>}<span><b>TURATH</b><small>DEVELOPMENT</small></span></button>
      <nav>{pages.map(([key,label])=><button key={key} className={page===key?'active':''} onClick={()=>navigate(key)}>{label}</button>)}</nav>
      <button className="public-login" onClick={onLogin}>بوابة الموظفين <span>↗</span></button>
    </header>

    {page==='home' && <>
      <section className="public-hero" id="top">
        <img className="public-hero-photo" src={heroImage} alt="مشروعات معمارية معاصرة"/>
        <div className="public-hero-shade"/>
        <div className="public-hero-content">
          <span className="public-kicker"><i/> TURATH DEVELOPMENT · REAL ESTATE & FINISHING</span>
          <h1>نبني قيمة.<br/><em>ونصنع مساحات.</em></h1>
          <p>وجهتك للعقارات المختارة وأعمال التشطيبات والتنفيذ. اكتشف مشروعاتنا وتعرّف على حلول تراث للمساحات.</p>
          <div className="public-hero-actions"><button className="public-primary" onClick={()=>navigate('properties')}>اكتشف العقارات <span>←</span></button><button className="public-secondary" onClick={()=>navigate('work')}>شاهد أعمال التشطيب</button></div>
        </div>
        <div className="public-hero-side"><span>01</span><i/><small>BUILDING<br/>BETTER SPACES</small></div>
        <div className="public-hero-bottom"><span>REAL ESTATE</span><span>INTERIOR FINISHING</span><span>DEVELOPMENT</span><span>EGYPT</span></div>
      </section>
      <section className="public-intro-strip"><div><b>عقارات مختارة</b><span>بيع · إيجار · فرص استثمارية</span></div><div><b>تشطيبات متكاملة</b><span>تصميم وتنفيذ باهتمام بالتفاصيل</span></div><div><b>رؤية تراث</b><span>جودة تليق بطموحك</span></div></section>
      {heroAd && <a className="public-ad-hero" href={heroAd.target_url || '#contact'} target={heroAd.target_url?'_blank':undefined} rel="noreferrer"><span className="public-ad-tag">مساحة إعلانية · برعاية</span>{heroAd.image_url&&<img src={heroAd.image_url} alt={heroAd.company_name}/>}<span className="public-ad-copy"><small>{heroAd.company_name}</small><b>{heroAd.title}</b><span>{heroAd.description}</span></span><span className="public-ad-arrow">↗</span></a>}
      <section className="public-listings">
        <div className="public-section-head"><div><span className="public-kicker">OUR PROJECTS</span><h2>اكتشف مشروعات تراث</h2><p>عقارات وأعمال تنفيذ مختارة من محفظة الشركة.</p></div><button className="public-text-link" onClick={()=>navigate('properties')}>كل العقارات والمشروعات ↗</button></div>
        <Cards items={allItems.slice(0,3)}/>
      </section>
      <section className="public-feature"><div className="public-feature-image"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt="تصميم داخلي راق"/></div><div className="public-feature-copy"><span className="public-kicker">THE TURATH APPROACH</span><h2>التفاصيل الصغيرة<br/>تصنع الفرق الكبير.</h2><p>من اختيار العقار المناسب إلى تنفيذ التشطيبات، نهتم بأن تكون كل خطوة واضحة وكل تفصيلة في مكانها.</p><button onClick={()=>navigate('about')}>تعرّف على تراث <i>←</i></button></div></section>
      {inlineAds.length>0&&<section className="public-partners"><span className="public-kicker">OUR PARTNERS</span><h2>شركاء النجاح</h2><div className="public-partner-grid">{inlineAds.map(ad=><a href={ad.target_url||'#contact'} target={ad.target_url?'_blank':undefined} rel="noreferrer" key={ad.id}>{ad.image_url&&<img src={ad.image_url} alt={ad.company_name}/>}<small>شريك تراث · إعلان</small><b>{ad.title}</b><span>{ad.description}</span></a>)}</div></section>}
    </>}

    {page==='properties' && <section className="public-inner-page"><div className="public-page-hero"><span className="public-kicker">TURATH REAL ESTATE</span><h1>عقارات وفرص<br/><em>تستحق الاكتشاف.</em></h1><p>تعرّف على العقارات المتاحة للبيع والإيجار وفرص الشراكة.</p></div><div className="public-section-head"><div><span className="public-kicker">PROPERTY PORTFOLIO</span><h2>العقارات المتاحة</h2><p>{properties.length} فرصة عقارية معروضة</p></div></div><Cards items={properties.map(x=>({...x,kind:'property'}))}/></section>}

    {page==='work' && <section className="public-inner-page"><div className="public-page-hero work-hero"><span className="public-kicker">TURATH FINISHING & EXECUTION</span><h1>مساحات تنبض<br/><em>بالتفاصيل.</em></h1><p>شاهد نماذج من أعمال التشطيب والتنفيذ التي نفخر بتقديمها.</p></div><div className="public-section-head"><div><span className="public-kicker">OUR WORK</span><h2>معرض أعمالنا</h2><p>{projects.length} مشروع منشور</p></div></div><Cards items={projects.map(x=>({...x,kind:'work'}))}/></section>}

    {page==='about' && <section className="public-inner-page"><div className="public-page-hero about-hero"><span className="public-kicker">ABOUT TURATH DEVELOPMENT</span><h1>نطوّر المساحات<br/><em>ونرتقي بالتجربة.</em></h1><p>تراث للتطوير العقاري والتشطيبات؛ رؤية تجمع بين الفرص العقارية وجودة التنفيذ.</p></div><div className="public-about-content"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt="مساحات معمارية"/><div><span className="public-kicker">WHO WE ARE</span><h2>رؤية واضحة.<br/>تنفيذ يهتم بالتفاصيل.</h2><p>نعمل في تراث على تقديم فرص عقارية وخدمات تشطيب وتنفيذ تساعد عملاءنا على الوصول إلى اختيارات مناسبة ومساحات أفضل. نؤمن أن الثقة تبدأ من الوضوح، وأن جودة العمل تظهر في التفاصيل.</p><button className="public-primary" onClick={()=>navigate('contact')}>تواصل مع فريق تراث ↗</button></div></div></section>}

    {page==='contact' && <section className="public-inner-page"><div className="public-page-hero contact-hero"><span className="public-kicker">CONTACT TURATH</span><h1>خلّينا نبدأ<br/><em>خطوتك القادمة.</em></h1><p>سواء بتدور على عقار أو محتاج خدمة تشطيب أو حابب تتعاون معنا، يسعدنا تواصلك.</p></div><div className="public-contact-content"><div><span className="public-kicker">GET IN TOUCH</span><h2>تواصل مع تراث</h2><p>للاستفسار عن العقارات أو خدمات التشطيب أو فرص التعاون والإعلان، تواصل مع فريق الشركة.</p><button className="public-primary" onClick={onLogin}>بوابة فريق العمل ↗</button></div><div className="public-contact-note"><b>هل ترغب في الإعلان على موقعنا؟</b><p>نوفر مساحات إعلانية للشركات والعلامات التجارية ذات الصلة بالعقارات والتشطيبات.</p><span>للاستفسار عن المساحات الإعلانية، تواصل مع إدارة تراث.</span></div></div></section>}

    <footer className="public-footer"><button className="public-brand" onClick={()=>navigate('home')}><span className="public-mark">ت</span><span><b>TURATH</b><small>DEVELOPMENT</small></span></button><div className="public-footer-links">{pages.map(([key,label])=><button key={key} onClick={()=>navigate(key)}>{label}</button>)}</div><span>© {new Date().getFullYear()} TURATH DEVELOPMENT · ALL RIGHTS RESERVED</span><button className="footer-login" onClick={onLogin}>دخول فريق العمل ↗</button></footer>

    {selected && <div className="public-detail-backdrop" onClick={()=>setSelected(null)}><section className="public-detail-modal" onClick={e=>e.stopPropagation()}><button className="public-detail-close" onClick={()=>setSelected(null)}>×</button><img src={selected.image_url || (selected.kind==='property'?'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85':'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85')} alt={selected.title}/><div><span className="public-kicker">{selected.kind==='property'?'TURATH REAL ESTATE':'TURATH PROJECT'}</span><h2>{selected.title}</h2><p>{selected.description || selected.address || 'للاستفسار عن تفاصيل المشروع، تواصل مع فريق تراث.'}</p>{selected.address&&<small>{selected.address}</small>}{(selected.price_text||selected.price)&&<b className="public-price">{selected.price_text||Number(selected.price).toLocaleString('ar-EG')+' جنيه'}</b>}<button className="public-primary" onClick={()=>{setSelected(null);navigate('contact')}}>استفسر عن التفاصيل ↗</button></div></section></div>}
  </main>
}
