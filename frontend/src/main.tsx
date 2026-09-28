import React,{useEffect,useMemo,useState} from 'react';import{createRoot}from'react-dom/client';import{Bell,Briefcase,CheckCircle,ChevronRight,ClipboardList,FileText,Home,LogOut,MapPin,Menu,MessageSquare,Paperclip,Plus,Search,Shield,Users,X,AlertTriangle,Clock,UserCheck,RefreshCw}from'lucide-react';import'./styles.css';
const API=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
type User={id:string;email:string;firstName:string;lastName:string;role:string;department?:{id:string;name:string}|null;citizenProfile?:any};
type Case={
  id:string;
  caseNumber:string;
  title:string;
  description:string;
  status:string;
  priority:string;
  submittedAt:string;
  address?:string|null;
  category?:any;
  department?:any;
  kebele?:any;
  citizen?:any;
  assignments?:any[];
  comments?:any[];
  attachments?:any[];
  history?:{
    id:string;
    status:string;
    note?:string|null;
    createdAt:string;
  }[];
};
async function api(path:string,opts:RequestInit={}){const token=localStorage.getItem('accessToken');const h=new Headers(opts.headers);if(!(opts.body instanceof FormData))h.set('Content-Type','application/json');if(token)h.set('Authorization',`Bearer ${token}`);const r=await fetch(API+path,{...opts,headers:h});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||`Request failed (${r.status})`);return j}
const roles:any={SUPER_ADMIN:'Super Admin',CITY_ADMIN:'City Admin',DEPARTMENT_ADMIN:'Department Admin',SUPERVISOR:'Supervisor',OFFICER:'Officer',FIELD_WORKER:'Field Worker',CITIZEN:'Citizen'};
function Login({onLogin}:{onLogin:(u:User)=>void}){const[e,setE]=useState('admin@adama.local'),[p,setP]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState('');async function submit(evn:React.FormEvent){evn.preventDefault();setBusy(true);setErr('');try{const j=await api('/auth/login',{method:'POST',body:JSON.stringify({email:e,password:p})});localStorage.setItem('accessToken',j.data.accessToken);localStorage.setItem('refreshToken',j.data.refreshToken);const m=await api('/auth/me');onLogin(m.data)}catch(x:any){setErr(x.message)}finally{setBusy(false)}}return <div className="login"><div className="login-card"><div className="brand"><div className="logo"><Shield/></div><div><h1>Adama City</h1><p>Digital Platform</p></div></div><h2>Welcome back</h2><p className="muted">Sign in to manage city services and citizen cases.</p>{err&&<div className="alert danger">{err}</div>}<form onSubmit={submit}><label>Email<input value={e} onChange={x=>setE(x.target.value)} type="email"/></label><label>Password<input value={p} onChange={x=>setP(x.target.value)} type="password" required/></label><button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form><div className="hint">Seed admin: <b>admin@adama.local</b></div></div></div>}
function App(){const[user,setUser]=useState<User|null>(null);const[page,setPage]=useState('dashboard');const[menu,setMenu]=useState(false);const[loading,setLoading]=useState(true);useEffect(()=>{if(localStorage.getItem('accessToken'))api('/auth/me').then(j=>setUser(j.data)).catch(()=>localStorage.clear()).finally(()=>setLoading(false));else setLoading(false)},[]);if(loading)return <div className="loading">Loading Adama City Platform…</div>;if(!user)return <Login onLogin={setUser}/>;return <Shell user={user} page={page} setPage={setPage} menu={menu} setMenu={setMenu} onLogout={()=>{localStorage.clear();setUser(null)}}/>}
function Shell({user,page,setPage,menu,setMenu,onLogout}:{user:User;page:string;setPage:(x:string)=>void;menu:boolean;setMenu:(x:boolean)=>void;onLogout:()=>void}){const admin=['SUPER_ADMIN','CITY_ADMIN'].includes(user.role);const citizen=user.role==='CITIZEN';const nav=[['dashboard','Dashboard',Home],['cases','Cases',Briefcase],...(citizen?[['newcase','Submit Case',Plus]]:[]),['notifications','Notifications',Bell],...(admin?[['users','Users',Users],['locations','Locations',MapPin]]:[])];return <div className="app"><aside className={menu?'open':''}><div className="side-brand"><div className="logo small"><Shield/></div><span>ADAMA DIGITAL</span></div>{nav.map(([id,label,I]:any)=><button key={id} className={page===id?'nav active':'nav'} onClick={()=>{setPage(id);setMenu(false)}}><I size={19}/>{label}</button>)}<div className="side-bottom"><button className="nav" onClick={onLogout}><LogOut size={19}/>Sign out</button></div></aside><main><header><button className="icon mobile" onClick={()=>setMenu(!menu)}><Menu/></button><div><strong>{page==='dashboard'?'City Operations':page==='newcase'?'Submit a Case':page[0].toUpperCase()+page.slice(1)}</strong><span className="crumb"> / {roles[user.role]}</span></div><div className="profile"><div className="avatar">{user.firstName[0]}{user.lastName[0]}</div><div><b>{user.firstName} {user.lastName}</b><small>{roles[user.role]}</small></div></div></header><section className="content">{page==='dashboard'?<Dashboard user={user} go={setPage}/>:page==='cases'?<Cases user={user}/>:page==='newcase'?<CaseForm onDone={()=>setPage('cases')}/>:page==='notifications'?<Notifications/>:page==='users'?<UsersPage/>:<Locations/>}</section></main></div>}
function Dashboard({user,go}:{user:User;go:(x:string)=>void}){const[cases,setCases]=useState<Case[]>([]),[notes,setNotes]=useState<any[]>([]);useEffect(()=>{api('/cases').then(j=>setCases(j.data||[])).catch(()=>{});api('/notifications').then(j=>setNotes(j.data||[])).catch(()=>{})},[]);const stats=[['Total Cases',cases.length,Briefcase],['Submitted',cases.filter(x=>x.status==='SUBMITTED').length,FileText],['In Progress',cases.filter(x=>['ASSIGNED','IN_PROGRESS','PENDING'].includes(x.status)).length,Clock],['Completed',cases.filter(x=>['COMPLETED','VERIFIED','CLOSED'].includes(x.status)).length,CheckCircle]];return <><div className="hero"><div><p className="eyebrow">ADAMA CITY DIGITAL PLATFORM</p><h1>Good day, {user.firstName}</h1><p>Monitor citizen requests, assignments and service delivery from one place.</p></div><button className="primary" onClick={()=>go(user.role==='CITIZEN'?'newcase':'cases')}><ClipboardList size={18}/>{user.role==='CITIZEN'?'Submit a Case':'Open Case Management'}</button></div><div className="stats">{stats.map(([t,n,I]:any)=><div className="stat" key={t}><div className="stat-icon"><I/></div><div><small>{t}</small><strong>{n}</strong></div></div>)}</div><div className="grid2"><div className="panel"><div className="panel-head"><h3>Recent Cases</h3><button className="link" onClick={()=>go('cases')}>View all <ChevronRight size={16}/></button></div>{cases.slice(0,6).map(c=><CaseRow c={c} key={c.id}/>)}{!cases.length&&<Empty text="No cases available for this account."/>}</div><div className="panel"><div className="panel-head"><h3>Recent Notifications</h3><button className="link" onClick={()=>go('notifications')}>View all</button></div>{notes.slice(0,5).map(n=><div className="note" key={n.id}><Bell size={17}/><div><b>{n.title}</b><p>{n.message}</p></div></div>)}{!notes.length&&<Empty text="No notifications."/>}</div></div></>}
function CaseRow({c,onClick}:{c:Case;onClick?:()=>void}){return <div className="case-row" onClick={onClick}><div className="case-mark"><Briefcase size={17}/></div><div className="case-main"><b>{c.caseNumber} · {c.title}</b><small>{c.category?.name||'Service'} · {new Date(c.submittedAt).toLocaleDateString()}</small></div><Badge text={c.status}/><Badge text={c.priority}/></div>}
function Cases({user}:{user:User}){const[cases,setCases]=useState<Case[]>([]),[selected,setSelected]=useState<Case|null>(null),[q,setQ]=useState(''),[busy,setBusy]=useState(true);const load=()=>{setBusy(true);api('/cases').then(j=>setCases(j.data||[])).catch(e=>alert(e.message)).finally(()=>setBusy(false))};useEffect(load,[]);const filtered=useMemo(()=>cases.filter(c=>(c.caseNumber+' '+c.title+' '+c.status).toLowerCase().includes(q.toLowerCase())),[cases,q]);return <>{selected?<CaseDetail c={selected} user={user} back={()=>{setSelected(null);load()}}/>:<div><div className="page-head"><div><h2>Case Management</h2><p className="muted">Cases available to your role and department.</p></div><button className="icon" onClick={load}><RefreshCw/></button></div><div className="toolbar"><div className="search"><Search size={18}/><input placeholder="Search case number, title or status" value={q} onChange={e=>setQ(e.target.value)}/></div><span>{filtered.length} cases</span></div><div className="panel table">{busy?<div className="loading">Loading cases…</div>:filtered.map(c=><CaseRow c={c} key={c.id} onClick={()=>api('/cases/'+c.id).then(j=>setSelected(j.data)).catch(e=>alert(e.message))}/>)}{!busy&&!filtered.length&&<Empty text="No cases found."/>}</div></div>}</>}
function CaseDetail({c,user,back}:{c:Case;user:User;back:()=>void}){const[detail,setDetail]=useState(c),[comments,setComments]=useState<any[]>([]),[attachments,setAttachments]=useState<any[]>([]),[comment,setComment]=useState(''),[users,setUsers]=useState<any[]>([]),[assignee,setAssignee]=useState('');const manager=['SUPER_ADMIN','CITY_ADMIN','DEPARTMENT_ADMIN','SUPERVISOR'].includes(user.role);const reload=()=>{api('/cases/'+c.id).then(j=>setDetail(j.data));api('/cases/'+c.id+'/comments').then(j=>setComments(j.data||[]));api('/cases/'+c.id+'/attachments').then(j=>setAttachments(j.data||[]))};useEffect(()=>{reload();if(manager)api('/users').then(j=>setUsers((j.data||[]).filter((x:any)=>['OFFICER','FIELD_WORKER','SUPERVISOR'].includes(x.role)&&x.isActive)))},[]);async function status(s:string){try{await api('/cases/'+c.id,{method:'PATCH',body:JSON.stringify({status:s})});reload()}catch(e:any){alert(e.message)}}async function assign(){if(!assignee)return;try{await api('/cases/'+c.id+'/assign',{method:'POST',body:JSON.stringify({assignedToId:assignee})});reload()}catch(e:any){alert(e.message)}}async function addComment(){if(!comment.trim())return;try{await api('/cases/'+c.id+'/comments',{method:'POST',body:JSON.stringify({comment})});setComment('');reload()}catch(e:any){alert(e.message)}}async function upload(e:React.ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];if(!f)return;const fd=new FormData();fd.append('file',f);try{await api('/cases/'+c.id+'/attachments',{method:'POST',body:fd});reload()}catch(x:any){alert(x.message)}}return <div><button className="back" onClick={back}>← Back to cases</button><div className="detail-grid"><div><div className="panel"><div className="detail-title"><div><p className="eyebrow">{detail.caseNumber}</p><h2>{detail.title}</h2></div><Badge text={detail.status}/></div><p>{detail.description}</p><div className="facts"><Fact l="Priority" v={detail.priority}/><Fact l="Category" v={detail.category?.name}/><Fact l="Department" v={detail.department?.name||'Unassigned'}/><Fact l="Location" v={detail.address||detail.kebele?.name||'Not provided'}/></div>{manager&&<div className="actionbar"><select value={detail.status} onChange={e=>status(e.target.value)}><option value="SUBMITTED">SUBMITTED</option><option value="UNDER_REVIEW">UNDER_REVIEW</option><option value="ASSIGNED">ASSIGNED</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="PENDING">PENDING</option><option value="COMPLETED">COMPLETED</option><option value="VERIFIED">VERIFIED</option><option value="REJECTED">REJECTED</option><option value="CANCELLED">CANCELLED</option><option value="CLOSED">CLOSED</option></select>{['SUPER_ADMIN','CITY_ADMIN','DEPARTMENT_ADMIN','SUPERVISOR'].includes(user.role)&&<><select value={assignee} onChange={e=>setAssignee(e.target.value)}><option value="">Assign to…</option>{users.map(u=><option value={u.id} key={u.id}>{u.firstName} {u.lastName} ({roles[u.role]})</option>)}</select><button className="primary" onClick={assign}><UserCheck size={17}/>Assign</button></>}</div>}</div><div className="panel"><h3>Comments</h3><div className="comment-list">{comments.map(x=><div className="comment" key={x.id}><div className="avatar">{x.user?.firstName?.[0]||'U'}</div><div><b>{x.user?.firstName} {x.user?.lastName}</b><p>{x.comment}</p><small>{new Date(x.createdAt).toLocaleString()}</small></div></div>)}{!comments.length&&<Empty text="No comments yet."/>}</div><div className="comment-box"><textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add an internal/public case comment…"/><button className="primary" onClick={addComment}><MessageSquare size={17}/>Add comment</button></div></div></div><div><div className="panel"><h3>Attachments</h3><label className="upload"><Paperclip/>Upload PDF, JPEG, PNG or WebP<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={upload}/></label>{attachments.map(a=><div className="attachment" key={a.id}><FileText size={18}/><div><b>{a.originalName}</b><small>{Math.round(a.fileSize/1024)} KB</small></div><button className="icon" onClick={()=>{const t=localStorage.getItem('accessToken');window.open(API+'/cases/'+c.id+'/attachments/'+a.id+'?token='+t,'_blank')}}>↗</button></div>)}</div><div className="panel"><h3>Case timeline</h3>{(detail.history||[]).map((h:any)=><div className="timeline" key={h.id}><span></span><div><b>{h.status}</b><p>{h.note}</p><small>{new Date(h.createdAt).toLocaleString()}</small></div></div>)}</div></div></div></div>}
function Fact({l,v}:{l:string;v:any}){return <div><small>{l}</small><b>{v||'—'}</b></div>}

function Badge({text}:{text:string}){
  return <span className={'badge '+String(text).toLowerCase()}>
    {text?.replace(/_/g,' ')}
  </span>
}

function Empty({text}:{text:string}){
  return <div className="empty">{text}</div>
}
function CaseForm({onDone}:{onDone:()=>void}){const[cats,setCats]=useState<any[]>([]),[keb,setKeb]=useState<any[]>([]),[form,setForm]=useState<any>({priority:'MEDIUM'}),[busy,setBusy]=useState(false);useEffect(()=>{api('/service-categories').then(j=>setCats(j.data||[]));api('/kebeles').then(j=>setKeb(j.data||[]))},[]);const set=(k:string,v:any)=>setForm({...form,[k]:v});async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);try{await api('/cases',{method:'POST',body:JSON.stringify(form)});alert('Case submitted successfully.');onDone()}catch(x:any){alert(x.message)}finally{setBusy(false)}}return <div><div className="page-head"><div><h2>Submit a Case</h2><p className="muted">Report a city service issue for follow-up.</p></div></div><form className="panel form" onSubmit={submit}><div className="form-grid"><label>Title<input required value={form.title||''} onChange={e=>set('title',e.target.value)}/></label><label>Category<select required value={form.categoryId||''} onChange={e=>set('categoryId',e.target.value)}><option value="">Select category</option>{cats.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label className="wide">Description<textarea required value={form.description||''} onChange={e=>set('description',e.target.value)}/></label><label>Priority<select value={form.priority} onChange={e=>set('priority',e.target.value)}><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>URGENT</option></select></label><label>Kebele<select value={form.kebeleId||''} onChange={e=>set('kebeleId',e.target.value)}><option value="">Select kebele</option>{keb.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>Address<input value={form.address||''} onChange={e=>set('address',e.target.value)}/></label><label>Latitude<input type="number" step="any" value={form.latitude||''} onChange={e=>set('latitude',e.target.value===''?undefined:Number(e.target.value))}/></label><label>Longitude<input type="number" step="any" value={form.longitude||''} onChange={e=>set('longitude',e.target.value===''?undefined:Number(e.target.value))}/></label></div><button className="primary" disabled={busy}>{busy?'Submitting…':'Submit Case'}</button></form></div>}
function Notifications(){
  const [n,setN]=useState<any[]>([]);

  const load=()=>{
    api('/notifications')
      .then(j=>setN(j.data||[]))
      .catch(e=>alert(e.message));
  };

  useEffect(()=>{
    load();
  },[]);

  async function read(id:string){
    try{
      await api('/notifications/'+id+'/read',{
        method:'PATCH'
      });
      load();
    }catch(e:any){
      alert(e.message);
    }
  }

  async function all(){
    try{
      await api('/notifications/read-all',{
        method:'PATCH'
      });
      load();
    }catch(e:any){
      alert(e.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Notifications</h2>
          <p className="muted">
            Case and system updates for your account.
          </p>
        </div>

        <button className="secondary" onClick={all}>
          Mark all read
        </button>
      </div>

      <div className="panel">
        {n.map(x=>(
          <div
            className={'notification '+(!x.isRead?'unread':'')}
            key={x.id}
          >
            <Bell/>

            <div>
              <b>{x.title}</b>
              <p>{x.message}</p>
              <small>
                {new Date(x.createdAt).toLocaleString()}
              </small>
            </div>

            {!x.isRead && (
              <button
                className="link"
                onClick={()=>read(x.id)}
              >
                Mark read
              </button>
            )}
          </div>
        ))}

        {!n.length && (
          <Empty text="No notifications."/>
        )}
      </div>
    </div>
  );
}
function UsersPage(){const[u,setU]=useState<any[]>([]),[busy,setBusy]=useState(true);const load=()=>{setBusy(true);api('/users').then(j=>setU(j.data||[])).catch(e=>alert(e.message)).finally(()=>setBusy(false))};useEffect(load,[]);async function toggle(x:any){await api('/users/'+x.id+'/status',{method:'PATCH',body:JSON.stringify({isActive:!x.isActive})});load()}return <div><div className="page-head"><div><h2>User Administration</h2><p className="muted">Manage administrators, supervisors, officers and citizens.</p></div><button className="icon" onClick={load}><RefreshCw/></button></div><div className="panel table">{busy?<div className="loading">Loading users…</div>:u.map(x=><div className="user-row" key={x.id}><div className="avatar">{x.firstName[0]}{x.lastName[0]}</div><div><b>{x.firstName} {x.lastName}</b><small>{x.email}</small></div><Badge text={x.role}/><span className={x.isActive?'active-dot':'inactive-dot'}>{x.isActive?'Active':'Inactive'}</span><button className="secondary" onClick={()=>toggle(x)}>{x.isActive?'Deactivate':'Activate'}</button></div>)}</div></div>}
function Locations(){const[s,setS]=useState<any[]>([]),[k,setK]=useState<any[]>([]);useEffect(()=>{api('/subcities').then(j=>setS(j.data||[]));api('/kebeles').then(j=>setK(j.data||[]))},[]);return <div><div className="page-head"><div><h2>Locations</h2><p className="muted">Development sub-cities and kebeles configured in the system.</p></div></div><div className="grid2"><div className="panel"><h3>Sub-Cities</h3>{s.map(x=><div className="location" key={x.id}><MapPin size={18}/><div><b>{x.name}</b><small>{x.code}</small></div></div>)}</div><div className="panel"><h3>Kebeles</h3>{k.map(x=><div className="location" key={x.id}><MapPin size={18}/><div><b>{x.name}</b><small>{x.code} · {x.subCity?.name||''}</small></div></div>)}</div></div></div>}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
