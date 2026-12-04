import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import PublicSite from './PublicSite'
import {
  LayoutDashboard, Users, ClipboardList, Building2, Video, Paintbrush, Image as ImageIcon,
  Settings, LogOut, Search, Bell, Plus, Menu, X, Clock3, CheckCircle2,
  CircleDashed, AlertCircle, ArrowUpRight, UserRound, ShieldCheck, Megaphone, Trash2
} from 'lucide-react'

const departments = ['الإدارة', 'العقارات', 'التشطيبات', 'الميديا']
const navItems = [
  { id: 'home', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'customers', label: 'العملاء', icon: Users },
  { id: 'properties', label: 'نشر العقارات', icon: Building2 },
  { id: 'portfolio', label: 'نشر التشطيبات', icon: ImageIcon },
  { id: 'tasks', label: 'المهام', icon: ClipboardList },
  { id: 'team', label: 'فريق العمل', icon: UserRound },
  { id: 'settings', label: 'إعدادات الموقع', icon: Settings }
]

function Login({ onLogin, onBack, logo, background }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    if (!supabase) return setError('إعدادات الاتصال بقاعدة البيانات غير مكتملة.')
    setBusy(true); setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setError('تعذر تسجيل الدخول. راجع البريد الإلكتروني وكلمة المرور.')
    else onLogin(data.session)
  }
  return <main className="login-shell">
    <section className="login-art" style={background ? {backgroundImage: "linear-gradient(145deg,rgba(24,57,79,.88),rgba(43,96,123,.82)),url(" + background + ")"} : undefined}>
      {logo ? <img className="brand-logo login-logo" src={logo} alt="شعار تراث"/> : <div className="brand-mark">ت</div>}
      <span className="eyebrow">TURATH GROUP</span>
      <h1>كل أعمالك،<br/><em>في مساحة واحدة.</em></h1>
      <p>منصة تراث لإدارة فرق العمل والعملاء والمشروعات، بوضوح وترابط.</p>
      <div className="art-lines"><i/><i/><i/></div>
      <small>نظام إدارة الشركة · إصدار 1.0</small>
    </section>
    <section className="login-panel">
      <div className="login-box">
        <div className="mobile-brand">{logo ? <img className="brand-logo mobile-logo" src={logo} alt="شعار تراث"/> : <div className="brand-mark">ت</div>}<b>TURATH</b></div>
        <span className="eyebrow">مرحباً بعودتك</span>
        <h2>تسجيل الدخول</h2>
        <button type="button" className="login-back" onClick={onBack}>العودة إلى الموقع</button>
        <p className="muted">أدخل بيانات حساب العمل للمتابعة إلى مساحة تراث.</p>
        <form onSubmit={submit}>
          <label>البريد الإلكتروني</label>
          <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@turath.com" dir="ltr"/>
          <label>كلمة المرور</label>
          <input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="أدخل كلمة المرور" dir="ltr"/>
          {error && <div className="error-note"><AlertCircle size={16}/>{error}</div>}
          <button className="primary-btn full" disabled={busy}>{busy ? 'جارٍ الدخول...' : 'دخول إلى النظام'} <ArrowUpRight size={17}/></button>
        </form>
        <div className="secure-note"><ShieldCheck size={16}/> اتصال آمن ومخصص لفريق العمل</div>
      </div>
      <footer>© {new Date().getFullYear()} TURATH GROUP</footer>
    </section>
  </main>
}

function App() {
  const [showLogin, setShowLogin] = useState(false)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [page, setPage] = useState('team')
  const [customers, setCustomers] = useState([])
  const [properties, setProperties] = useState([])
  const [tasks, setTasks] = useState([])
  const [team, setTeam] = useState([])
  const [departmentOptions, setDepartmentOptions] = useState([])
  const [employeeBusy, setEmployeeBusy] = useState(false)
  const [portfolioBusy, setPortfolioBusy] = useState(false)
  const [portfolio, setPortfolio] = useState([])
  const [ads, setAds] = useState([])
  const [showAd, setShowAd] = useState(false)
  const [adBusy, setAdBusy] = useState(false)
  const [showPortfolio, setShowPortfolio] = useState(false)
  const [showEmployee, setShowEmployee] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [showCustomer, setShowCustomer] = useState(false)
  const [showProperty, setShowProperty] = useState(false)
  const [showTask, setShowTask] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [logo, setLogo] = useState(localStorage.getItem('turath-logo') || '')
  const [logoName, setLogoName] = useState('')
  const [background, setBackground] = useState(localStorage.getItem('turath-background') || '')
  const [backgroundName, setBackgroundName] = useState('')
  const [brandingBusy, setBrandingBusy] = useState(false)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({data}) => { setSession(data.session); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (next) {
        if (!sessionStorage.getItem('turath-session-start')) sessionStorage.setItem('turath-session-start', String(Date.now()))
      } else {
        sessionStorage.removeItem('turath-session-start')
      }
      setSession(next)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setProfile(null); return }
    let active = true
    async function load() {
      const { data } = await supabase.from('profiles').select('id, full_name, username, role, job_title, active, department_id, departments(name)').eq('id', session.user.id).maybeSingle()
      if (active) setProfile(data || { full_name: session.user.email, role: 'employee' })
      const [c, propertiesResult, t, p, items, depts, adsResult] = await Promise.all([
        supabase.from('customers').select('*').order('created_at', {ascending:false}).limit(100),
        supabase.from('properties').select('*').order('created_at', {ascending:false}).limit(200),
        supabase.from('tasks').select('*').order('created_at', {ascending:false}).limit(100),
        supabase.from('profiles').select('id,full_name,username,job_title,role,active,departments(name)').limit(100),
        supabase.from('portfolio_items').select('*').order('created_at',{ascending:false}).limit(100),
        supabase.from('departments').select('id,name').order('name'),
        supabase.from('advertisements').select('*').order('created_at',{ascending:false}).limit(100)
      ])
      if (!active) return
      setCustomers(c.data || []); setProperties(propertiesResult.data || []); setTasks(t.data || []); setTeam(p.data || []); setPortfolio(items.data || []); setDepartmentOptions(depts.data || []); setAds(adsResult.data || [])
    }
    load()
    return () => { active = false }
  }, [session])

  useEffect(() => {
    if (!session) return
    const expires = Number(sessionStorage.getItem('turath-session-start') || Date.now())
    if (!sessionStorage.getItem('turath-session-start')) sessionStorage.setItem('turath-session-start', String(expires))
    const remaining = Math.max(0, expires + 5 * 60 * 60 * 1000 - Date.now())
    const timer = setTimeout(() => supabase.auth.signOut(), remaining)
    return () => clearTimeout(timer)
  }, [session])

  function handleLogoUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setNotice('اختار ملف صورة صحيح.'); return }
    if (file.size > 2 * 1024 * 1024) { setNotice('حجم الشعار لازم يكون أقل من 2 ميجابايت.'); return }
    const reader = new FileReader()
    reader.onload = () => { setLogo(String(reader.result || '')); setLogoName(file.name) }
    reader.readAsDataURL(file)
  }


  function handleBackgroundUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setNotice('اختار صورة خلفية صحيحة.'); return }
    if (file.size > 8 * 1024 * 1024) { setNotice('حجم صورة الخلفية لازم يكون أقل من 8 ميجابايت.'); return }
    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, 1920 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        setBackground(canvas.toDataURL('image/jpeg', 0.76))
        setBackgroundName(file.name)
      }
      image.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  }

  async function saveBranding() {
    if (!supabase) { setNotice('تعذر الاتصال بقاعدة البيانات.'); return }
    setBrandingBusy(true)
    try {
      async function uploadAsset(value, filename) {
        if (!value || !value.startsWith('data:')) return value || null
        const blob = await (await fetch(value)).blob()
        const path = 'branding/' + crypto.randomUUID() + '-' + filename
        const { error } = await supabase.storage.from('portfolio').upload(path, blob, {
          cacheControl: '31536000', upsert: false, contentType: blob.type || 'image/jpeg'
        })
        if (error) throw error
        return supabase.storage.from('portfolio').getPublicUrl(path).data.publicUrl
      }
      const logoUrl = await uploadAsset(logo, 'logo')
      const backgroundUrl = await uploadAsset(background, 'background')
      const { error } = await supabase.from('site_settings').upsert({
        id: 1, logo_url: logoUrl, background_url: backgroundUrl, updated_at: new Date().toISOString()
      }, { onConflict: 'id' })
      if (error) throw error
      setLogo(logoUrl || '')
      setBackground(backgroundUrl || '')
      if (logoUrl) localStorage.setItem('turath-logo', logoUrl)
      else localStorage.removeItem('turath-logo')
      if (backgroundUrl) localStorage.setItem('turath-background', backgroundUrl)
      else localStorage.removeItem('turath-background')
      setNotice('تم حفظ الشعار والخلفية على الموقع لكل الزوار.')
    } catch (error) {
      setNotice('تعذر حفظ الهوية على الموقع: ' + (error?.message || 'تحقق من تنفيذ تحديث إعدادات الموقع في قاعدة البيانات.'))
    } finally {
      setBrandingBusy(false)
    }
  }

  async function refresh() {
    const [c,propertiesResult,t,p,items] = await Promise.all([
      supabase.from('customers').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('properties').select('*').order('created_at',{ascending:false}).limit(200),
      supabase.from('tasks').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('profiles').select('id,full_name,username,job_title,role,active,departments(name)').limit(100),
      supabase.from('portfolio_items').select('*').order('created_at',{ascending:false}).limit(100)
    ])
    if (p.error) throw new Error('تم إنشاء الحساب، لكن تعذر تحميل قائمة الموظفين: ' + p.error.message)
    if (propertiesResult.error) throw new Error('تعذر تحميل بيانات العقارات: ' + propertiesResult.error.message)
    setCustomers(c.data || []); setProperties(propertiesResult.data || []); setTasks(t.data || []); setTeam(p.data || []); setPortfolio(items.data || [])
  }
  async function logout() {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) { setNotice('تعذر تسجيل الخروج: ' + error.message); return }
      sessionStorage.removeItem('turath-session-start')
      setSession(null)
      setProfile(null)
      setPage('team')
    } catch (error) {
      setNotice('تعذر تسجيل الخروج. حاول مرة أخرى: ' + (error?.message || 'خطأ غير معروف'))
    }
  }
  async function addCustomer(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const {error} = await supabase.from('customers').insert({
      name: form.get('name'), phone: form.get('phone'), email: form.get('email') || null,
      notes: form.get('notes') || null, created_by: session.user.id
    })
    if (error) setNotice('لم نتمكن من حفظ العميل. راجع أعمدة جدول العملاء وسياسات الصلاحيات.')
    else { setShowCustomer(false); setNotice('تمت إضافة العميل بنجاح'); refresh() }
  }
  async function addProperty(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const { data, error } = await supabase.from('properties').insert({
      customer_number: String(form.get('customer_number') || '').trim(),
      plot_number: String(form.get('plot_number') || '').trim(),
      address: String(form.get('address') || '').trim(),
      ownership_original: String(form.get('ownership_original') || 'لا'),
      deal_type: String(form.get('deal_type') || ''),
      property_type: String(form.get('property_type') || ''),
      required: String(form.get('required') || '').trim(),
      created_by: session.user.id
    }).select().single()
    if (error) { setNotice('تعذر حفظ بيانات العقار: ' + error.message); return }
    let publishMessage = 'تم حفظ العقار ونشره على الموقع العام.'
    const imageFile = form.get('image_file')
    if (imageFile instanceof File && imageFile.size) {
      const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, '-')
      const imagePath = 'properties/' + crypto.randomUUID() + '-' + safeName
      const { error: uploadError } = await supabase.storage.from('portfolio').upload(imagePath, imageFile, { cacheControl:'3600', upsert:false, contentType:imageFile.type })
      if (uploadError) {
        publishMessage = 'تم حفظ العقار، لكن تعذر رفع صورته: ' + uploadError.message
      } else {
        const imageUrl = supabase.storage.from('portfolio').getPublicUrl(imagePath).data.publicUrl
        const { error: listingError } = await supabase.from('property_listings').update({ image_url: imageUrl }).eq('source_property_id', data.id)
        if (listingError) publishMessage = 'تم حفظ العقار، لكن تعذر ربط الصورة بالعرض العام: ' + listingError.message
      }
    }
    setProperties(current => [data, ...current])
    setShowProperty(false)
    setNotice(publishMessage)
  }

  async function addTask(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const {error} = await supabase.from('tasks').insert({
      title: form.get('title'), description: form.get('description') || null,
      assigned_to: form.get('assigned_to') || null,
      due_date: form.get('due_date') || null,
      status: 'pending', created_by: session.user.id
    })
    if (error) setNotice('تعذر حفظ المهمة. تحقق من إعدادات جدول المهام.')
    else { setShowTask(false); setNotice('تمت إضافة المهمة'); refresh() }
  }

  async function addEmployee(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const employee = {
      email: String(form.get('email') || '').trim(),
      password: String(form.get('password') || ''),
      full_name: String(form.get('full_name') || '').trim(),
      role: String(form.get('role') || 'employee')
    }
    if (employee.password.length < 8) {
      setNotice('كلمة المرور لازم تكون 8 أحرف على الأقل.')
      return
    }
    setEmployeeBusy(true)
    let result
    try {
      result = await supabase.functions.invoke('create-employee', { body: employee })
    } catch (invokeError) {
      setEmployeeBusy(false)
      setNotice('فشل الاتصال بخدمة إنشاء الموظفين: ' + (invokeError?.message || 'تعذر الوصول إلى الخادم'))
      return
    }
    const { data, error } = result
    if (error || data?.error) {
      let detail = error?.message || ''
      try { if (error?.context) detail += ' — ' + await error.context.clone().text() } catch {}
      setEmployeeBusy(false)
      setNotice(data?.error || detail || 'تعذر إنشاء حساب الموظف. تحقق من نشر الدالة وصلاحياتك.')
      return
    }
    const newEmployee = { id: data.id, full_name: employee.full_name, username: employee.email, role: employee.role, active: true }
    setTeam(current => [newEmployee, ...current.filter(p => p.id !== data.id)])
    try {
      await refresh()
      setNotice('تم إنشاء حساب الموظف بنجاح، وظهر في قائمة الفريق.')
    } catch (refreshError) {
      setNotice('الحساب اتعمل بنجاح، لكن تعذر تحديث قائمة الفريق. ' + refreshError.message)
    }
    setEmployeeBusy(false)
    setShowEmployee(false)
  }

  async function addPortfolioItem(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const imageFile = form.get('image_file')
    if (!(imageFile instanceof File) || !imageFile.size) {
      setNotice('اختار صورة من جهازك أولاً.')
      return
    }
    setPortfolioBusy(true)
    const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const imagePath = session.user.id + '/' + crypto.randomUUID() + '-' + safeName
    const { error: uploadError } = await supabase.storage.from('portfolio').upload(imagePath, imageFile, {
      cacheControl: '3600', upsert: false, contentType: imageFile.type
    })
    if (uploadError) {
      setPortfolioBusy(false)
      setNotice('تعذر رفع الصورة. تأكد من تنفيذ إعدادات معرض الصور في Supabase.')
      return
    }
    const { data: publicData } = supabase.storage.from('portfolio').getPublicUrl(imagePath)
    const { error } = await supabase.from('portfolio_items').insert({
      title: form.get('title'), description: form.get('description') || null,
      image_url: publicData.publicUrl, category: form.get('category') || 'عام',
      price: form.get('price') ? Number(form.get('price')) : null,
      status: form.get('status') || 'published', created_by: session.user.id
    })
    if (error) {
      await supabase.storage.from('portfolio').remove([imagePath])
      setNotice('تم رفع الصورة لكن تعذر حفظ بيانات العمل. راجع صلاحيات جدول المعرض.')
    } else {
      setShowPortfolio(false)
      setNotice('تم رفع الصورة وإضافة العمل إلى المعرض')
      refresh()
    }
    setPortfolioBusy(false)
  }


  async function addAdvertisement(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const starts = form.get('starts_at') ? new Date(form.get('starts_at')).toISOString() : new Date().toISOString()
    const ends = form.get('ends_at') ? new Date(form.get('ends_at')).toISOString() : new Date(Date.now()+30*86400000).toISOString()
    if (new Date(ends) <= new Date(starts)) { setNotice('تاريخ نهاية الإعلان لازم يكون بعد تاريخ البداية.'); return }
    const imageFile = form.get('image_file')
    let adImageUrl = String(form.get('image_url')||'').trim() || null
    if (!(imageFile instanceof File && imageFile.size) && !adImageUrl) { setNotice('ارفع صورة البانر أو ضع رابط صورة الإعلان.'); return }
    setAdBusy(true)
    if (imageFile instanceof File && imageFile.size) {
      const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, '-')
      const imagePath = 'ads/' + crypto.randomUUID() + '-' + safeName
      const { error: uploadError } = await supabase.storage.from('portfolio').upload(imagePath, imageFile, { cacheControl:'3600', upsert:false, contentType:imageFile.type })
      if (uploadError) { setAdBusy(false); setNotice('تعذر رفع صورة الإعلان: ' + uploadError.message); return }
      adImageUrl = supabase.storage.from('portfolio').getPublicUrl(imagePath).data.publicUrl
    }
    const { data, error } = await supabase.from('advertisements').insert({
      company_name: String(form.get('company_name')||'').trim(), title: String(form.get('title')||'').trim(),
      description: String(form.get('description')||'').trim() || null, image_url: adImageUrl,
      target_url: String(form.get('target_url')||'').trim() || null, placement: form.get('placement') || 'inline',
      status: 'published', starts_at: starts, ends_at: ends, created_by: session.user.id
    }).select().single()
    setAdBusy(false)
    if (error) { setNotice('تعذر حفظ الإعلان: '+error.message); return }
    setAds(current=>[data,...current]); setShowAd(false); setNotice('تم إضافة الإعلان بنجاح.')
  }

  async function updateAdStatus(ad, status) {
    const { error } = await supabase.from('advertisements').update({status}).eq('id',ad.id)
    if (error) setNotice('تعذر تحديث حالة الإعلان: '+error.message)
    else { setAds(current=>current.map(x=>x.id===ad.id?{...x,status}:x)); setNotice('تم تحديث حالة الإعلان.') }
  }

  async function deleteAd(ad) {
    if (!window.confirm('متأكد من حذف إعلان '+ad.company_name+'؟')) return
    const { error } = await supabase.from('advertisements').delete().eq('id',ad.id)
    if (error) setNotice('تعذر حذف الإعلان: '+error.message)
    else { setAds(current=>current.filter(x=>x.id!==ad.id)); setNotice('تم حذف الإعلان.') }
  }

  async function updatePortfolioStatus(item, status) {
    const { error } = await supabase.from('portfolio_items').update({ status }).eq('id', item.id)
    if (error) setNotice('تعذر تحديث حالة عرض العمل.')
    else { setPortfolio(current => current.map(x => x.id === item.id ? { ...x, status } : x)); setNotice('تم تحديث حالة العمل') }
  }

  async function updateTaskStatus(task, status) {
    const { error } = await supabase.from('tasks').update({ status, updated_at: new Date().toISOString() }).eq('id', task.id)
    if (error) setNotice('تعذر تحديث حالة المهمة. تحقق من صلاحيات المهمة.')
    else { setTasks(current => current.map(item => item.id === task.id ? { ...item, status } : item)); setNotice('تم تحديث حالة المهمة') }
  }

  const filteredCustomers = useMemo(() => customers.filter(x => [x.name,x.phone,x.email].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())), [customers,search])
  const filteredProperties = useMemo(() => properties.filter(x => [x.customer_number,x.plot_number,x.address,x.ownership_original,x.deal_type,x.property_type,x.required].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())), [properties,search])
  const filteredTasks = useMemo(() => tasks.filter(x => [x.title,x.description,x.status].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())), [tasks,search])
  if (loading) return <div className="loading-screen"><div className="brand-mark">ت</div><span>جارٍ تجهيز مساحة تراث...</span></div>
  if (!showLogin) return <PublicSite logo={logo} background={background} onLogin={() => setShowLogin(true)}/>;
  if (!session) return <Login onLogin={setSession} onBack={() => setShowLogin(false)} logo={logo} background={background}/>
  const name = profile?.full_name || profile?.username || session.user.email
  // The original TURATH owner account is the permanent system administrator.
  const accountEmail = session.user.email?.toLowerCase()
  const isOwnerAccount = accountEmail === 'turath@gmail.com'
  const isAssistantManager = accountEmail === 'youssef@gmail.com'
  const isAdmin = isOwnerAccount || isAssistantManager || profile?.role === 'admin' || profile?.role === 'manager'
  const isPublisher = profile?.role === 'publisher'
  const canManageAds = isAdmin || isPublisher
  const canPublish = isAdmin || isPublisher
  const visibleNavItems = isAdmin
    ? [{ id: 'ads', label: 'الإعلانات', icon: Megaphone }, ...navItems]
    : isPublisher
      ? [{ id: 'properties', label: 'نشر العقارات', icon: Building2 }, { id: 'portfolio', label: 'نشر التشطيبات', icon: ImageIcon }, { id: 'ads', label: 'الإعلانات', icon: Megaphone }, { id: 'team', label: 'فريق العمل', icon: UserRound }]
      : [{ id: 'team', label: 'فريق العمل', icon: UserRound }]

  return <div className="app-shell" style={background ? {backgroundImage: "linear-gradient(rgba(244,246,248,.88),rgba(244,246,248,.88)),url(" + background + ")",backgroundSize:"cover",backgroundPosition:"center",backgroundAttachment:"fixed"} : undefined}>
    {mobileNav && <button className="scrim" onClick={()=>setMobileNav(false)} aria-label="إغلاق القائمة"/>}
    <aside className={mobileNav ? 'sidebar open' : 'sidebar'}>
      <div className="side-brand">{logo ? <img className="brand-logo sidebar-logo" src={logo} alt="شعار تراث"/> : <div className="brand-mark small">ت</div>}<div><b>TURATH</b><small>GROUP WORKSPACE</small></div><button className="close-nav" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">مساحة العمل</div>
      <nav>{visibleNavItems.map(item => <button key={item.id} className={page===item.id?'nav-item active':'nav-item'} onClick={()=>{setPage(item.id);setMobileNav(false);setSearch('')}}><item.icon size={19}/><span>{item.label}</span>{item.id==='tasks' && tasks.length>0 && <small>{tasks.length}</small>}</button>)}</nav>
      <div className="side-bottom"><div className="side-help"><div className="help-icon"><Building2 size={18}/></div><b>تراث جروب</b><p>مساحة موحدة لإدارة أعمالك.</p></div><button className="logout-btn" onClick={logout}><LogOut size={17}/> تسجيل الخروج</button></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div><span className="crumb">مساحة العمل</span><h2>{visibleNavItems.find(n=>n.id===page)?.label}</h2></div></div><div className="top-actions"><div className="today"><Clock3 size={15}/>{new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date())}</div><button className="icon-btn" title="الإشعارات"><Bell size={18}/><i/></button><div className="user-chip"><div className="avatar">{String(name).charAt(0)}</div><div><b>{name}</b><small>{profile?.job_title || 'عضو فريق'}</small></div></div></div></header>

      <div className="page-content">
        {notice && <div className="notice"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
        {page==='home' && <>
          <section className="welcome-row"><div><span className="eyebrow">لوحة المتابعة</span><h1>أهلاً، {name} <span>👋</span></h1><p>إليك نظرة سريعة على سير العمل داخل تراث اليوم.</p></div><div className="welcome-date">{new Date().toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}</div></section>
          <section className="stats-grid">
            <Stat icon={Users} label="إجمالي العملاء" value={customers.length} tint="blue" hint="العملاء المسجلون"/>
            <Stat icon={ClipboardList} label="إجمالي المهام" value={tasks.length} tint="violet" hint="كل التكليفات"/>
            <Stat icon={CheckCircle2} label="مهام مكتملة" value={tasks.filter(t=>t.status==='completed'||t.status==='done').length} tint="green" hint="تم إنجازها"/>
            <Stat icon={UserRound} label="أفراد الفريق" value={team.length} tint="sand" hint="حسابات الموظفين"/>
          </section>
          <section className="dashboard-grid"><div className="panel"><div className="panel-head"><div><h3>أحدث المهام</h3><p>متابعة آخر التكليفات المسجلة</p></div><button className="text-btn" onClick={()=>setPage('tasks')}>عرض الكل <ArrowUpRight size={15}/></button></div>{tasks.slice(0,5).length ? tasks.slice(0,5).map(t=><TaskRow key={t.id} task={t} onStatusChange={status=>updateTaskStatus(t,status)}/>) : <Empty icon={ClipboardList} title="لا توجد مهام بعد" text="ابدأ بإضافة أول مهمة لفريق العمل."/>}</div>
          <div className="panel"><div className="panel-head"><div><h3>أحدث العملاء</h3><p>آخر العملاء الذين تمت إضافتهم</p></div><button className="text-btn" onClick={()=>setPage('customers')}>عرض الكل <ArrowUpRight size={15}/></button></div>{customers.slice(0,5).length ? customers.slice(0,5).map(c=><div className="customer-row" key={c.id}><div className="avatar pale">{(c.name||'?').charAt(0)}</div><div className="row-grow"><b>{c.name}</b><small>{c.phone||c.email||'بدون بيانات اتصال'}</small></div><ArrowUpRight size={15} className="muted-icon"/></div>) : <Empty icon={Users} title="قائمة العملاء فارغة" text="ستظهر هنا أحدث بيانات العملاء."/>}</div></section>
          <section className="department-section"><div className="panel-head"><div><h3>قطاعات الشركة</h3><p>الأقسام الرئيسية في مساحة تراث</p></div></div><div className="department-grid"><Department icon={Building2} name="العقارات" desc="العملاء والفرص العقارية" color="blue"/><Department icon={Paintbrush} name="التشطيبات" desc="المشروعات والتنفيذ" color="sand"/><Department icon={Video} name="الميديا" desc="المحتوى والإنتاج الإبداعي" color="violet"/><Department icon={ShieldCheck} name="الإدارة" desc="الإشراف وإدارة الشركة" color="green"/></div></section>
        </>}
        {page==='customers' && <><PageIntro title="إدارة العملاء" text="سجل بيانات العملاء وتابع التواصل معهم." action={()=>setShowCustomer(true)} actionText="إضافة عميل"/><div className="toolbar"><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالاسم أو رقم الهاتف..."/></div><span className="result-count">{filteredCustomers.length} عميل</span></div><div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>اسم العميل</th><th>رقم الهاتف</th><th>البريد الإلكتروني</th><th>ملاحظات</th></tr></thead><tbody>{filteredCustomers.map(c=><tr key={c.id}><td><b>{c.name}</b></td><td dir="ltr">{c.phone||'—'}</td><td dir="ltr">{c.email||'—'}</td><td>{c.notes||'—'}</td></tr>)}</tbody></table>{!filteredCustomers.length&&<Empty icon={Users} title="لا توجد نتائج" text="أضف عميلاً جديداً أو غيّر كلمات البحث."/>}</div></div></>}
        {page==='properties' && <><PageIntro title="قسم العقارات" text="سجل بيانات العملاء والقطع والعروض العقارية." action={()=>setShowProperty(true)} actionText="إضافة عقار"/><div className="toolbar"><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث برقم العميل أو القطعة أو العنوان..."/></div><span className="result-count">{filteredProperties.length} سجل</span></div><div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>رقم العميل</th><th>رقم القطعة</th><th>العنوان</th><th>ملك أصيل؟</th><th>نوع التعامل</th><th>نوع العقار</th><th>المطلوب</th></tr></thead><tbody>{filteredProperties.map(item=><tr key={item.id}><td><b>{item.customer_number||'—'}</b></td><td>{item.plot_number||'—'}</td><td>{item.address||'—'}</td><td>{item.ownership_original||'—'}</td><td>{item.deal_type||'—'}</td><td>{item.property_type||'—'}</td><td>{item.required||'—'}</td></tr>)}</tbody></table>{!filteredProperties.length&&<Empty icon={Building2} title="لا توجد سجلات عقارية" text="أضف أول سجل عقاري لتظهر بياناته هنا."/>}</div></div></>}
        {page==='tasks' && <><PageIntro title="المهام والتكليفات" text="أنشئ المهام وسجل متابعة تنفيذها." action={()=>setShowTask(true)} actionText="مهمة جديدة"/><div className="toolbar"><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث في المهام..."/></div><span className="result-count">{filteredTasks.length} مهمة</span></div><div className="task-list panel">{filteredTasks.map(t=><TaskRow key={t.id} task={t} large onStatusChange={status=>updateTaskStatus(t,status)}/>)}{!filteredTasks.length&&<Empty icon={ClipboardList} title="لا توجد مهام" text="ابدأ بإنشاء أول تكليف."/>}</div></>}
        {page==='portfolio' && canPublish && <><PageIntro title="نشر أعمال التشطيبات" text="ارفع صور التشطيبات وأضف وصف العمل ليظهر على الموقع العام." action={()=>setShowPortfolio(true)} actionText="إضافة عمل جديد"/><div className="ads-admin-grid">{portfolio.map(item=><article className="ads-admin-card" key={item.id}><div className="ads-admin-image">{item.image_url?<img src={item.image_url} alt={item.title}/>:<div> TURATH </div>}<span className={'ads-status '+item.status}>{item.status==='published'?'منشور':'مسودة'}</span></div><div className="ads-admin-body"><small>{item.category||'تشطيبات'}</small><h3>{item.title}</h3><p>{item.description||'بدون وصف'}</p><div className="ads-admin-actions"><select aria-label="حالة العمل" value={item.status||'published'} onChange={e=>updatePortfolioStatus(item,e.target.value)}><option value="draft">مسودة</option><option value="published">منشور</option></select></div></div></article>)}</div>{!portfolio.length&&<div className="panel"><Empty icon={ImageIcon} title="لا توجد أعمال منشورة" text="اضغط إضافة عمل جديد لرفع أول مشروع تشطيب."/></div>}</>}
        {page==='ads' && canManageAds && <><PageIntro title="إدارة الإعلانات" text="أضف إعلانات الشركات وحدد مكان ظهورها ومدة عرضها على الموقع العام." action={()=>setShowAd(true)} actionText="إضافة إعلان"/><div className="ads-admin-grid">{ads.map(ad=><article className="ads-admin-card" key={ad.id}><div className="ads-admin-image">{ad.image_url?<img src={ad.image_url} alt={ad.company_name}/>:<div>AD SPACE</div>}<span className={'ads-status '+ad.status}>{ad.status==='published'?'منشور':ad.status==='paused'?'متوقف':'مسودة'}</span></div><div className="ads-admin-body"><small>{ad.company_name} · {ad.placement==='hero'?'الشريط الرئيسي':'داخل المعروض'}</small><h3>{ad.title}</h3><p>{ad.description||'بدون وصف'}</p><div className="ads-admin-dates">من {new Date(ad.starts_at).toLocaleDateString('ar-EG')} إلى {new Date(ad.ends_at).toLocaleDateString('ar-EG')}</div><div className="ads-admin-actions"><select aria-label="حالة الإعلان" value={ad.status} onChange={e=>updateAdStatus(ad,e.target.value)}><option value="draft">مسودة</option><option value="published">منشور</option><option value="paused">متوقف</option></select><button type="button" className="ads-delete" onClick={()=>deleteAd(ad)}><Trash2 size={15}/> حذف</button></div></div></article>)}</div>{!ads.length&&<div className="panel"><Empty icon={Megaphone} title="لا توجد إعلانات حتى الآن" text="أضف أول إعلان لشركة ترغب في الظهور على منصة تراث."/></div>}</>}
        {page==='team' && <><PageIntro title="فريق العمل" text="إدارة حسابات الموظفين وتوزيعهم على أقسام الشركة." action={isAdmin?()=>setShowEmployee(true):null} actionText="إضافة موظف"/><div className="team-grid">{team.map(p=><div className="team-card" key={p.id}><div className="avatar large">{(p.full_name||p.username||'?').charAt(0)}</div><b>{p.full_name||p.username||'موظف'}</b><span>{p.job_title||'عضو فريق'}</span><small>{p.departments?.name||'لم يحدد القسم'}</small><i className={p.active===false?'status inactive':'status'}>{p.active===false?'غير نشط':'نشط'}</i></div>)}</div>{!team.length&&<div className="panel"><Empty icon={Users} title="لا يوجد موظفون ظاهرون" text="ستظهر حسابات الفريق هنا بعد ربط ملفات الموظفين." /></div>}</>}
        {page==='settings' && <><PageIntro title="إعدادات النظام" text="إعدادات مساحة العمل والهوية البصرية."/><div className="settings-grid"><div className="panel settings-card"><div className="settings-icon"><Building2/></div><h3>هوية الشركة</h3><p>ارفع الشعار والخلفية من جهازك، وسيظهرا في واجهة النظام على هذا الجهاز.</p><label>ملف الشعار (PNG أو JPG، حتى 2 ميجابايت)</label><input type="file" accept="image/*" onChange={handleLogoUpload}/>{logoName&&<small>{logoName}</small>}{logo&&<img src={logo} alt="معاينة الشعار" style={{maxWidth:140,maxHeight:100,objectFit:'contain',margin:'12px 0'}}/>}<label>صورة خلفية النظام (حتى 8 ميجابايت)</label><input type="file" accept="image/*" onChange={handleBackgroundUpload}/>{backgroundName&&<small>{backgroundName}</small>}{background&&<img src={background} alt="معاينة الخلفية" style={{width:'100%',maxHeight:130,objectFit:'cover',borderRadius:10,margin:'12px 0'}}/>}<button className="primary-btn" disabled={brandingBusy} onClick={saveBranding}>{brandingBusy?'جارٍ حفظ الهوية...':'حفظ الشعار والخلفية على الموقع'}</button><button type="button" className="text-btn" onClick={()=>{localStorage.removeItem('turath-background');setBackground('');setBackgroundName('');setNotice('تمت إزالة الخلفية')}}>إزالة الخلفية</button></div><div className="panel settings-card"><div className="settings-icon"><ShieldCheck/></div><h3>الأمان والجلسات</h3><p>يتم إنهاء جلسة الدخول تلقائياً بعد خمس ساعات من تسجيل الدخول على هذا الجهاز.</p><div className="security-line"><span>مدة الجلسة</span><b>5 ساعات</b></div><div className="security-line"><span>المستخدم الحالي</span><b>{session.user.email}</b></div><div className="security-line"><span>مستوى الصلاحية</span><b>{isAdmin?'إدارة':'موظف'}</b></div></div></div></>}
      </div>
      <footer className="app-footer"><span>© TURATH GROUP</span><span>مساحة عمل موحدة لإدارة الشركة</span></footer>
    </main>
    {showProperty&&<Modal title="إضافة بيانات عقارية" close={()=>setShowProperty(false)}><form onSubmit={addProperty}><label>رقم العميل *</label><input name="customer_number" required placeholder="اكتب رقم العميل"/><label>رقم القطعة</label><input name="plot_number" placeholder="رقم القطعة"/><label>العنوان</label><input name="address" placeholder="المنطقة والشارع والعنوان بالتفصيل"/><label>هل الملك أصيل؟</label><select name="ownership_original" defaultValue="لا"><option value="نعم">نعم</option><option value="لا">لا</option></select><label>نوع التعامل</label><select name="deal_type" required defaultValue=""><option value="" disabled>اختر نوع التعامل</option><option value="بيع">بيع</option><option value="إيجار">إيجار</option><option value="مشاركة أرض">مشاركة أرض</option><option value="مشاركة مصانع">مشاركة مصانع</option></select><label>نوع العقار</label><select name="property_type" required defaultValue=""><option value="" disabled>اختر نوع العقار</option><option value="تجاري">تجاري</option><option value="إداري">إداري</option><option value="سكني">سكني</option></select><label>المطلوب</label><textarea name="required" rows="4" placeholder="اكتب المطلوب..."/><label>صورة العقار (اختياري)</label><input name="image_file" type="file" accept="image/*"/><small className="muted">سيظهر العقار على الموقع العام بعد الحفظ.</small><button className="primary-btn full">حفظ ونشر العقار</button></form></Modal>}
    {showCustomer&&<Modal title="إضافة عميل جديد" close={()=>setShowCustomer(false)}><form onSubmit={addCustomer}><label>اسم العميل *</label><input name="name" required placeholder="الاسم بالكامل"/><label>رقم الهاتف</label><input name="phone" placeholder="01xxxxxxxxx" dir="ltr"/><label>البريد الإلكتروني</label><input name="email" type="email" placeholder="name@email.com" dir="ltr"/><label>ملاحظات</label><textarea name="notes" rows="3" placeholder="تفاصيل إضافية عن العميل"/><button className="primary-btn full">حفظ العميل</button></form></Modal>}
    {showAd&&canManageAds&&<Modal title="إضافة إعلان جديد" close={()=>!adBusy&&setShowAd(false)}><form onSubmit={addAdvertisement}><label>اسم الشركة *</label><input name="company_name" required placeholder="اسم الشركة المعلنة"/><label>عنوان الإعلان *</label><input name="title" required placeholder="عنوان جذاب للإعلان"/><label>وصف الإعلان</label><textarea name="description" rows="3" placeholder="تفاصيل مختصرة عن العرض أو الخدمة"/><label>صورة البانر *</label><input name="image_file" type="file" accept="image/*"/><small className="muted">ارفع صورة من جهازك أو ضع رابط صورة مباشر.</small><input name="image_url" type="url" placeholder="رابط صورة البانر (اختياري)" dir="ltr"/><label>رابط العميل عند الضغط (اختياري)</label><input name="target_url" type="url" placeholder="https://..." dir="ltr"/><label>مكان ظهور البانر</label><select name="placement" defaultValue="hero"><option value="hero">البانر الرئيسي أعلى الموقع</option><option value="inline">قسم شركاء تراث</option></select><small className="muted">سيُنشر الإعلان فور الحفظ ويظل ظاهرًا لمدة 30 يومًا.</small><button className="primary-btn full" disabled={adBusy}>{adBusy?'جارٍ نشر البانر...':'نشر البانر على الموقع'}</button></form></Modal>}
    {showPortfolio&&canPublish&&<Modal title="نشر عمل تشطيب جديد" close={()=>!portfolioBusy&&setShowPortfolio(false)}><form onSubmit={addPortfolioItem}><label>عنوان العمل *</label><input name="title" required placeholder="مثال: تشطيب شقة بالتجمع"/><label>وصف العمل</label><textarea name="description" rows="3" placeholder="تفاصيل التنفيذ والخامات..."/><label>صورة العمل *</label><input name="image_file" type="file" accept="image/*" required/><label>التصنيف</label><select name="category" defaultValue="تشطيبات"><option value="تشطيبات">تشطيبات</option><option value="تصميم داخلي">تصميم داخلي</option><option value="تطوير عقاري">تطوير عقاري</option></select><label>السعر (اختياري)</label><input name="price" type="number" min="0" placeholder="السعر بالجنيه"/><label>حالة النشر</label><select name="status" defaultValue="published"><option value="published">نشر على الموقع</option><option value="draft">حفظ كمسودة</option></select><button className="primary-btn full" disabled={portfolioBusy}>{portfolioBusy?'جارٍ الرفع...':'حفظ ونشر العمل'}</button></form></Modal>}
    {showEmployee&&<Modal title="إضافة موظف جديد" close={()=>!employeeBusy&&setShowEmployee(false)}><form onSubmit={addEmployee}><label>اسم الموظف *</label><input name="full_name" required placeholder="اسم الموظف"/><label>اسم المستخدم (البريد الإلكتروني) *</label><input name="email" type="email" required placeholder="employee@email.com" dir="ltr"/><label>كلمة المرور *</label><input name="password" type="password" minLength="8" required placeholder="8 أحرف على الأقل" dir="ltr"/><label>صلاحية الحساب</label><select name="role" defaultValue="employee"><option value="employee">موظف عادي</option><option value="publisher">مسؤول النشر والإعلانات</option></select><button className="primary-btn full" disabled={employeeBusy}>{employeeBusy?'جارٍ إنشاء الحساب...':'إضافة الموظف'}</button></form></Modal>}
    {showTask&&<Modal title="إنشاء مهمة جديدة" close={()=>setShowTask(false)}><form onSubmit={addTask}><label>عنوان المهمة *</label><input name="title" required placeholder="اكتب عنوان المهمة"/><label>تفاصيل المهمة</label><textarea name="description" rows="4" placeholder="اكتب تفاصيل التكليف..."/><label>إسناد إلى موظف</label><select name="assigned_to" defaultValue=""><option value="">بدون إسناد حالياً</option>{team.filter(p=>p.active!==false).map(p=><option key={p.id} value={p.id}>{p.full_name||p.username} — {p.departments?.name||'بدون قسم'}</option>)}</select><label>تاريخ التسليم</label><input name="due_date" type="date"/><button className="primary-btn full">إنشاء المهمة</button></form></Modal>}
  </div>
}

function Stat({icon:Icon,label,value,tint,hint}) { return <div className="stat-card"><div className={'stat-icon '+tint}><Icon size={20}/></div><span>{label}</span><strong>{value}</strong><small>{hint}</small></div> }
function TaskRow({task,large,onStatusChange}) { const done=task.status==='completed'||task.status==='done'; return <div className={large?'task-row large-row':'task-row'}><div className={done?'task-status done':'task-status'}>{done?<CheckCircle2 size={18}/>:<CircleDashed size={18}/>}</div><div className="row-grow"><b>{task.title||'مهمة بدون عنوان'}</b>{large&&<small>{task.description||'لا توجد تفاصيل إضافية'}</small>}{large&&task.due_date&&<small>موعد التسليم: {new Date(task.due_date+'T00:00:00').toLocaleDateString('ar-EG')}</small>}</div>{onStatusChange&&<select className="task-status-select" aria-label="حالة المهمة" value={done?'completed':task.status||'pending'} onChange={e=>onStatusChange(e.target.value)}><option value="pending">قيد المتابعة</option><option value="in_progress">جاري التنفيذ</option><option value="completed">مكتملة</option></select>}</div> }
function Empty({icon:Icon,title,text}) { return <div className="empty-state"><div><Icon size={23}/></div><b>{title}</b><p>{text}</p></div> }
function PageIntro({title,text,action,actionText}) { return <section className="page-intro"><div><span className="eyebrow">إدارة مساحة العمل</span><h1>{title}</h1><p>{text}</p></div>{action&&<button className="primary-btn" onClick={action}><Plus size={17}/>{actionText}</button>}</section> }
function Department({icon:Icon,name,desc,color}) { return <div className="department-card"><div className={'department-icon '+color}><Icon size={20}/></div><div><b>{name}</b><small>{desc}</small></div><ArrowUpRight size={16}/></div> }
function Modal({title,close,children}) { return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><div className="modal"><div className="modal-head"><h3>{title}</h3><button onClick={close}><X/></button></div>{children}</div></div> }

export default App
