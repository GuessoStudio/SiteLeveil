import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'

// Optional test dependency. This harness never connects to a hosted project.
const { PGlite } = await import(process.env.LEVEIL_ANALYTICS_POSTGRES_MODULE ?? '@electric-sql/pglite')

const pg = new PGlite()
const vite = await createServer({configFile:false, optimizeDeps:{noDiscovery:true,include:[]}, server:{middlewareMode:true,hmr:false}})
const load = name => vite.ssrLoadModule('/server/' + name + '.ts')
const { createAnalyticsGateway } = await load('analytics-gateway')
const user = '00000000-0000-0000-0000-000000000001'
const session = '00000000-0000-0000-0000-000000000002'
const factor = '00000000-0000-0000-0000-000000000003'
const otherUser = '00000000-0000-0000-0000-000000000004'
const query = 'select public.leveil_campaign_report($1::uuid, $2::uuid, $3::boolean, $4::text, $5::text) as report'
const callSql = async (period, stream='marketing', id=user) => (await pg.query(query,[id,session,true,stream,period])).rows[0].report
try {
  await pg.exec("create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create table auth.sessions(id uuid primary key, user_id uuid, not_after timestamptz, aal text, factor_id uuid); create table auth.mfa_factors(id uuid primary key, user_id uuid, factor_type text, status text);")
  const original = await readFile('supabase/migrations/20261208061818_leveil_analytics.sql','utf8')
  await pg.exec(original.split('create extension if not exists pg_cron;')[0])
  const migration = await readFile('supabase/migrations/20261210100850_leveil_analytics_campaign_reports.sql','utf8')
  await pg.exec("insert into auth.users values ('" + user + "'),('" + otherUser + "'); insert into leveil_private.admins values ('" + user + "'); insert into auth.sessions values ('" + session + "','" + user + "',null,'aal2','" + factor + "'); insert into auth.mfa_factors values ('" + factor + "','" + user + "','totp','verified');")
  const baseDay = "(date_trunc('week', date_trunc('month', current_date) - interval '1 month' + interval '6 days')::date)"
  const today = "(statement_timestamp() at time zone 'Europe/Paris')::date"
  await pg.exec("insert into leveil_private.cells select true, " + baseDay + "+d, page, 'marketing',action,source,campaign,content,hits from (values (0,'home','view','instagram','big-five-lancement','reel-big-five',2),(1,'bfas40','view','instagram','big-five-lancement','reel-big-five',4),(0,'bfas40','view','youtube','big-five-lancement','short-big-five',14),(1,'bfas40','view','youtube','big-five-lancement','short-big-five',15),(0,'bfas40','view','facebook','big-five-lancement','post-big-five',4),(0,'bfas40','view','tiktok','big-five-lancement','tiktok-big-five',8),(0,'blog','view','unknown','','',3),(7,'blog','view','unknown','','',3)) as fixture(d,page,action,source,campaign,content,hits)")
  await pg.exec("insert into leveil_private.cells values (true," + today + ",'bfas40','audience','start','','','',1),(true," + today + ",'bfas40','marketing','finish','instagram','big-five-lancement','reel-big-five',1),(false," + today + ",'bfas40','audience','start','','','',99)")
  await pg.exec("insert into leveil_private.cells select true, " + baseDay + "+d, 'bfas40', 'marketing','start',source,'big-five-lancement',content,hits from (values (0,'youtube','short-big-five',7),(1,'youtube','short-big-five',8),(0,'instagram','reel-big-five',1)) as fixture(d,source,content,hits)")
  await pg.exec(`
    insert into leveil_private.cells
    select true, ${baseDay} + offset_day, 'bfas40', 'marketing', action,
      'instagram', 'big-five-lancement', 'reel-big-five', hits
    from (values (2, 'share', 3), (3, 'share', 3), (1, 'copy', 3), (2, 'copy', 3))
      as fixture(offset_day, action, hits);
    insert into leveil_private.cells
    select true, ${baseDay} + offset_day, 'bfas40', 'audience', 'view', '', '', '', 5
    from (values (0), (1), (3), (6)) as fixture(offset_day);
    insert into leveil_private.budget values (false, ${today}, 99), (true, ${today}, 1);
    update leveil_private.settings set mode='live';
  `)
  const snapshot = async () => (await pg.query(`
    select
      (select jsonb_agg(to_jsonb(c) order by synthetic, day, page, stream, action, source, campaign, content)
        from leveil_private.cells c) as cells,
      (select jsonb_agg(to_jsonb(b) order by synthetic, day) from leveil_private.budget b) as budget,
      (select to_jsonb(s) from leveil_private.settings s where singleton) as settings,
      public.leveil_report($1::uuid, $2::uuid, true, 'marketing') as previous_report,
      pg_get_functiondef('public.leveil_report(uuid,uuid,boolean,text)'::regprocedure) as previous_entry,
      pg_get_functiondef('public.leveil_collect(boolean,text,text,boolean,text,text,text,text,text)'::regprocedure) as previous_writer,
      has_function_privilege('authenticated', 'public.leveil_report(uuid,uuid,boolean,text)', 'execute') as public_access
  `, [user, session])).rows[0]
  const preMigration = await snapshot()
  await pg.exec(migration)
  assert.deepEqual(await snapshot(), preMigration, 'Migration additive et ancien rapport utilisable pour le retour arrière')
  for (const role of ['anon','authenticated']) {
    await pg.exec('set role ' + role)
    await assert.rejects(callSql('today'), err => err.code === '42501')
    await pg.exec('reset role')
  }
  await pg.exec('set role service_role')
  assert.equal(await callSql('today', 'marketing', otherUser),null)
  assert.equal(await callSql('unlisted'),null)
  assert.deepEqual((await callSql('today')).global,{finish:1})
  assert.deepEqual((await callSql('today','audience')).global,{start:1})
  assert.deepEqual((await callSql('today')).rows,[])
  const week = await callSql('week')
  assert.equal(new Date(week.start + 'T12:00Z').getUTCDay(),1)
  assert.equal(week.global.finish,1)
  const report = await callSql('90')
  assert.equal(report.global.view,53)
  assert.deepEqual(report.rows.filter(row => row.action === 'view').map(({source,page,content,hits,precision}) => ({source,page,content,hits,precision})).sort((a,b)=>a.source.localeCompare(b.source)),[
    {source:'instagram',page:null,content:'',hits:5,precision:'week'},
    {source:'unknown',page:null,content:'',hits:5,precision:'month'},
    {source:'youtube',page:'bfas40',content:'short-big-five',hits:25,precision:'week'},
  ])
  assert.equal(report.global.start,16)
  assert.deepEqual(report.rows.filter(row => row.action === 'start').map(row => [row.source,row.hits]),[['youtube',10]])
  const [{ tuesday_closed, wednesday_closed, thursday_closed, sunday_closed }] = (await pg.query(`
    select (${baseDay} + 2)::text as tuesday_closed, (${baseDay} + 3)::text as wednesday_closed,
           (${baseDay} + 4)::text as thursday_closed, (${baseDay} + 7)::text as sunday_closed
  `)).rows
  const shares = report.rows.filter(row => row.action === 'share')
  assert.deepEqual(shares.map(row => [row.first_day, row.after_day, row.page, row.hits]),
    [[tuesday_closed, thursday_closed, null, 5]], 'Les faibles volumes des mercredi et jeudi paraissent à leur clôture')
  assert.deepEqual(report.rows.filter(row => row.action === 'copy').map(row => row.precision),
    ['month'], 'Deux blocs adjacents ne permettent pas un sous-total chevauchant')
  const audienceHistory = await callSql('90','audience')
  assert.deepEqual(audienceHistory.rows.map(row => row.after_day).sort(), [wednesday_closed, sunday_closed])
  assert.deepEqual((await pg.query(query,[user,session,false,'audience','today'])).rows[0].report.global, {start:99})
  await pg.exec('reset role')
  await pg.exec("update auth.sessions set aal='aal1'")
  assert.equal(await callSql('90'),null)
  await pg.exec("update auth.sessions set aal='aal2'; update auth.mfa_factors set status='unverified'")
  assert.equal(await callSql('90'),null)
  await pg.exec("update auth.mfa_factors set status='verified'")
  const origin = 'https://leveil-recette.invalid'
  function token(aal2) {
    return 'fixture.' + Buffer.from(JSON.stringify({sub:user,session_id:session,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600,aal:aal2?'aal2':'aal1',amr:[{method:aal2?'totp':'password'}]})).toString('base64url') + '.fixture'
  }
  let rpcRequests = []
  const gateway = createAnalyticsGateway({origin,url:'https://supabase-recette.invalid',publishableKey:'test',serverKey:'test',proofKey:'test',rateKey:'test',admin:true,collect:true,synthetic:true},
    async (url, options) => {
      const path = new URL(url).pathname
      if (path === '/auth/v1/user') return Response.json({id:user})
      const body = JSON.parse(options.body)
      if (path === '/rest/v1/rpc/leveil_admin') return Response.json(true)
      assert.equal(path,'/rest/v1/rpc/leveil_campaign_report')
      rpcRequests.push(body)
      return Response.json(await callSql(body.p_period,body.p_stream))
    })
  const http = (endpoint, queryString='', aal=2) => gateway(new Request(origin+'/api/leveil-analytics/'+endpoint+'?'+queryString,{headers:aal ? {cookie:'__Secure-leveil_admin=' + token(aal===2)} : {}}),'192.0.2.1')
  for (const endpoint of ['report','export']) {
    assert.equal((await http(endpoint,'days=today',0)).status,401)
    assert.equal((await http(endpoint,'days=today',1)).status,401)
  }
  assert.equal(rpcRequests.length,0)
  assert.equal((await http('report','days=today&days=week')).status,400)
  const exact = await http('report','days=today')
  assert.equal(exact.status,200)
  assert.match(exact.headers.get('cache-control'),/no-store/)
  const exactView = await exact.json()
  assert.equal(exactView.totals.start,1)
  assert.equal(exactView.totalsExact,true)
  const base = 'days=90&stream=marketing&grain=week'
  const overall = await (await http('report',base)).json()
  assert.equal(overall.totals.view,53)
  for(const [filters,expected] of [
    ['&source=instagram',5],['&campaign=big-five-lancement&source=instagram',5],
    ['&source=instagram&page=bfas40',0],['&source=instagram&test=bfas40',0],
    ['&campaign=big-five-lancement&content=reel-big-five',0],['&source=facebook',0],['&source=tiktok',0],
  ]){
    const filtered = await (await http('report',base+filters)).json()
    assert.equal(filtered.totalsExact,false)
    assert.equal(filtered.totals.view,expected,filters)
    const csv = await (await http('export',base+filters)).text()
    assert.doesNotMatch(csv,/Totaux globaux exacts|reel-big-five/)
  }
  const csv = await http('export',base)
  assert.match(csv.headers.get('content-type'),/text\/csv/)
  assert.match(await csv.text(),/Totaux globaux exacts/)
  const [{ version }] = (await pg.query('select current_setting(\'server_version\') as version')).rows
  console.log(`PostgreSQL local ${version} et passerelle : conservation ligne par ligne, ancien RPC, droits AAL2, volumes exacts, blocs courts, masquage, croisements et CSV validés.`)
} finally {
  await vite.close()
  await pg.close()
}
