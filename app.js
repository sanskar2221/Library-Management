(() => {
  const KEY = 'pageAndPineLibrary.v2';
  const dateOffset = (days) => { const d = new Date(); d.setDate(d.getDate()+days); return d.toISOString().slice(0,10); };
  const sample = () => ({
    books:[
      {id:'B001',title:'The Blue Umbrella',author:'Ruskin Bond',isbn:'978-81-291-0871-4',subject:'Fiction',total:5},
      {id:'B002',title:'Wings of Fire',author:'A. P. J. Abdul Kalam',isbn:'978-81-7371-146-6',subject:'Biography',total:4},
      {id:'B003',title:'The Jungle Book',author:'Rudyard Kipling',isbn:'978-0-14-132529-3',subject:'Fiction',total:6},
      {id:'B004',title:'A Brief History of Time',author:'Stephen Hawking',isbn:'978-0-553-10953-5',subject:'Science',total:3},
      {id:'B005',title:'Matilda',author:'Roald Dahl',isbn:'978-0-14-241037-0',subject:'Fiction',total:4},
      {id:'B006',title:'The Story of My Experiments with Truth',author:'M. K. Gandhi',isbn:'978-81-7229-008-6',subject:'Biography',total:2}
    ],
    students:[
      {id:'ST1001',name:'Aarav Sharma',className:'8-A',email:'aarav.sharma@school.edu'},
      {id:'ST1002',name:'Diya Patel',className:'7-B',email:'diya.patel@school.edu'},
      {id:'ST1003',name:'Kabir Singh',className:'9-A',email:'kabir.singh@school.edu'},
      {id:'ST1004',name:'Meera Nair',className:'8-B',email:'meera.nair@school.edu'},
      {id:'ST1005',name:'Ishaan Gupta',className:'6-A',email:'ishaan.gupta@school.edu'},
      {id:'ST1006',name:'Anaya Rao',className:'7-A',email:'anaya.rao@school.edu'}
    ],
    loans:[
      {id:'L001',bookId:'B001',studentId:'ST1001',issueDate:dateOffset(-3),dueDate:dateOffset(11),returnDate:null},
      {id:'L002',bookId:'B004',studentId:'ST1002',issueDate:dateOffset(-20),dueDate:dateOffset(-6),returnDate:null},
      {id:'L003',bookId:'B003',studentId:'ST1003',issueDate:dateOffset(-12),dueDate:dateOffset(2),returnDate:null},
      {id:'L004',bookId:'B002',studentId:'ST1004',issueDate:dateOffset(-28),dueDate:dateOffset(-14),returnDate:dateOffset(-10)},
      {id:'L005',bookId:'B005',studentId:'ST1005',issueDate:dateOffset(-1),dueDate:dateOffset(13),returnDate:null},
      {id:'L006',bookId:'B006',studentId:'ST1006',issueDate:dateOffset(-34),dueDate:dateOffset(-20),returnDate:dateOffset(-18)}
    ]
  });
  const load = () => {
    try {
      const current=JSON.parse(localStorage.getItem(KEY));
      if(current?.books&&current?.students&&current?.loans){if(current.books.length||current.students.length||current.loans.length)return current;const data=sample();save(data);return data;}
      const old=JSON.parse(localStorage.getItem('pageAndPineLibrary.v1'));
      if(old?.books&&old?.students&&old?.loans){
        save(old); return old;
      }
    } catch {}
    const data=sample();save(data);return data;
  };
  const save = (data) => localStorage.setItem(KEY,JSON.stringify(data));
  let db=load(), currentView='overview', toastTimer;
  const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bookBy=id=>db.books.find(x=>x.id===id), studentBy=id=>db.students.find(x=>x.id===id);
  const activeLoans=()=>db.loans.filter(l=>!l.returnDate), overdue=()=>activeLoans().filter(l=>l.dueDate<dateOffset(0));
  const available=book=>book.total-db.loans.filter(l=>l.bookId===book.id&&!l.returnDate).length;
  const pretty=d=>new Date(`${d}T00:00:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  const initials=n=>n.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
  function notify(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
  function render(){renderOverview();renderBooks();renderStudents();renderLoans()}
  function renderOverview(){const copies=db.books.reduce((n,b)=>n+b.total,0);$('#kpiBooks').textContent=copies;$('#kpiTitles').textContent=db.books.length;$('#kpiIssued').textContent=activeLoans().length;$('#kpiOverdue').textContent=overdue().length;$('#kpiStudents').textContent=db.students.length;$('#overdueBadge').textContent=overdue().length;
    const recent=[...db.loans].sort((a,b)=>b.issueDate.localeCompare(a.issueDate)).slice(0,4);$('#recentActivity').innerHTML=recent.length?recent.map(l=>{const b=bookBy(l.bookId),s=studentBy(l.studentId);return `<div class="activity-row"><span class="activity-symbol">${l.returnDate?'✓':'↗'}</span><div><strong>${l.returnDate?'Returned':'Issued'} · ${esc(b?.title||'Removed book')}</strong><small>${esc(s?.name||'Former student')} ${l.returnDate?'returned':'borrowed'} this book</small></div><span class="activity-date">${pretty(l.returnDate||l.issueDate)}</span></div>`}).join(''):'<div class="empty-state">No activity yet.</div>';
    $('#overdueList').innerHTML=overdue().length?overdue().slice(0,4).map(l=>{const b=bookBy(l.bookId),s=studentBy(l.studentId);return `<div class="overdue-row"><div><strong>${esc(b?.title||'Removed book')}</strong><small>${esc(s?.name||'Former student')} · due ${pretty(l.dueDate)}</small></div><span class="status overdue-pill" style="margin-left:auto">${Math.floor((Date.now()-new Date(`${l.dueDate}T00:00:00`))/86400000)} days late</span></div>`}).join(''):'<div class="empty-state">No overdue books. Lovely.</div>'}
  function renderBooks(){const q=$('#bookSearch').value.toLowerCase(),f=$('#bookFilter').value;const rows=db.books.filter(b=>`${b.title} ${b.author} ${b.isbn} ${b.subject}`.toLowerCase().includes(q)).filter(b=>f==='all'||(f==='available'?available(b)>0:available(b)===0));$('#booksTable').innerHTML=rows.length?rows.map(b=>`<tr><td><div class="book-title">${esc(b.title)}</div><div class="book-author">${esc(b.author)}</div></td><td>${esc(b.isbn||'—')}</td><td>${esc(b.subject)}</td><td>${b.total}</td><td><span class="availability ${available(b)>0?'available-pill':'out-pill'}">${available(b)} available</span></td><td><button class="row-action" data-delete-book="${esc(b.id)}">Remove</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty-state">No books match your search.</td></tr>'}
  function renderStudents(){const q=$('#studentSearch').value.toLowerCase();const rows=db.students.filter(s=>`${s.name} ${s.id} ${s.className} ${s.email}`.toLowerCase().includes(q));$('#studentsTable').innerHTML=rows.length?rows.map(s=>`<tr><td><div class="book-title">${esc(s.name)}</div></td><td>${esc(s.id)}</td><td>${esc(s.className)}</td><td>${esc(s.email)}</td><td>${activeLoans().filter(l=>l.studentId===s.id).length}</td></tr>`).join(''):'<tr><td colspan="5" class="empty-state">No students match your search.</td></tr>'}
  function renderLoans(){const q=$('#loanSearch').value.toLowerCase(),f=$('#loanFilter').value;let rows=db.loans.filter(l=>{const b=bookBy(l.bookId),s=studentBy(l.studentId);return `${b?.title||''} ${s?.name||''} ${s?.id||''}`.toLowerCase().includes(q)});rows=rows.filter(l=>f==='all'||(f==='returned'?!!l.returnDate:f==='overdue'?!l.returnDate&&l.dueDate<dateOffset(0):!l.returnDate));rows.sort((a,b)=>b.issueDate.localeCompare(a.issueDate));$('#loansTable').innerHTML=rows.length?rows.map(l=>{const b=bookBy(l.bookId),s=studentBy(l.studentId),isLate=!l.returnDate&&l.dueDate<dateOffset(0);return `<tr><td><div class="book-title">${esc(b?.title||'Removed book')}</div><div class="book-author">${esc(s?.name||'Former student')} · ${esc(s?.id||'')}</div></td><td>${pretty(l.issueDate)}</td><td>${pretty(l.dueDate)}</td><td><span class="status ${l.returnDate?'returned-pill':isLate?'overdue-pill':'issued-pill'}">${l.returnDate?'Returned':isLate?'Overdue':'Issued'}</span></td><td>${l.returnDate?`<span class="book-author">Returned ${pretty(l.returnDate)}</span>`:`<button class="row-action" data-return="${esc(l.id)}">Record return</button>`}</td></tr>`}).join(''):'<tr><td colspan="5" class="empty-state">No loans in this view.</td></tr>'}
  function go(view){currentView=view;$$('.view').forEach(x=>x.classList.add('hidden'));$(`#${view}View`).classList.remove('hidden');$$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('#pageTitle').textContent=view==='overview'?'Good morning, librarian':({books:'Book inventory',students:'Student records',loans:'Book status'})[view];window.scrollTo(0,0)}
  const field=(name,label,type='text',required=true,full=false,extra='')=>`<div class="field ${full?'full':''}"><label for="field_${name}">${label}${required?' *':''}</label><input id="field_${name}" name="${name}" type="${type}" ${required?'required':''} ${extra}></div>`;
  function openForm(kind){const dlg=$('#formDialog'),form=$('#dataForm'),fields=$('#formFields');form.dataset.kind=kind;$('#formError').textContent='';let title='',markup='';
    if(kind==='book'){title='Add a book';markup=field('title','Book title','text',true,true)+field('author','Author')+field('isbn','ISBN','text',false)+field('subject','Subject')+field('total','Total copies','number',true,false,'min="1" value="1"')}
    if(kind==='student'){title='Add a student';markup=field('name','Student name')+field('id','Student ID')+field('className','Class / section')+field('email','School email','email',false,true)}
    if(kind==='loan'){title='Issue a book';const bookOptions=db.books.filter(b=>available(b)>0).map(b=>`<option value="${esc(b.id)}">${esc(b.title)} · ${available(b)} available</option>`).join('');const studentOptions=db.students.map(s=>`<option value="${esc(s.id)}">${esc(s.name)} · ${esc(s.className)}</option>`).join('');markup=`<div class="field full"><label for="field_bookId">Book *</label><select id="field_bookId" name="bookId" required>${bookOptions||'<option value="">No books available</option>'}</select></div><div class="field full"><label for="field_studentId">Student *</label><select id="field_studentId" name="studentId" required>${studentOptions||'<option value="">No students registered</option>'}</select></div>`+field('issueDate','Issue date','date',true,false,`value="${dateOffset(0)}"`)+field('dueDate','Due date','date',true,false,`value="${dateOffset(14)}"`)}
    $('#dialogTitle').textContent=title;fields.innerHTML=markup;$('#submitDialog').textContent=kind==='loan'?'Issue book':'Save record';$('#submitDialog').disabled=kind==='loan'&&(!db.books.some(b=>available(b)>0)||!db.students.length);dlg.showModal()}
  $('#dataForm').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),kind=form.dataset.kind;const v=Object.fromEntries(fd.entries());try{if(kind==='book'){if(db.books.some(b=>b.isbn&&b.isbn===v.isbn))throw Error('A book with this ISBN is already in the catalog.');db.books.push({id:`B${Date.now()}`,title:v.title.trim(),author:v.author.trim(),isbn:v.isbn.trim(),subject:v.subject.trim(),total:Number(v.total)});notify('Book added to inventory.')}
      if(kind==='student'){if(db.students.some(s=>s.id.toLowerCase()===v.id.trim().toLowerCase()))throw Error('That student ID is already in use.');db.students.push({id:v.id.trim(),name:v.name.trim(),className:v.className.trim(),email:v.email.trim()});notify('Student record added.')}
      if(kind==='loan'){const b=bookBy(v.bookId);if(!b||available(b)<1)throw Error('That title has no copies available.');if(v.dueDate<v.issueDate)throw Error('Due date must be on or after the issue date.');db.loans.push({id:`L${Date.now()}`,bookId:v.bookId,studentId:v.studentId,issueDate:v.issueDate,dueDate:v.dueDate,returnDate:null});notify('Book issued successfully.')}
      save(db);$('#formDialog').close();form.reset();render()}catch(err){$('#formError').textContent=err.message}});
  document.addEventListener('click',e=>{const nav=e.target.closest('[data-view]'),goto=e.target.closest('[data-goto]');if(nav)go(nav.dataset.view);if(goto)go(goto.dataset.goto);const ret=e.target.closest('[data-return]');if(ret){const loan=db.loans.find(l=>l.id===ret.dataset.return);if(loan&&!loan.returnDate){loan.returnDate=dateOffset(0);save(db);render();notify('Return recorded. Inventory updated.')}}const rem=e.target.closest('[data-delete-book]');if(rem){const id=rem.dataset.deleteBook;if(db.loans.some(l=>l.bookId===id&&!l.returnDate)){notify('This book has an active loan and cannot be removed.');return}db.books=db.books.filter(b=>b.id!==id);save(db);render();notify('Book removed from catalog.')}});
  $('#addBookBtn').addEventListener('click',()=>openForm('book'));$('#addStudentBtn').addEventListener('click',()=>openForm('student'));$('#issueBookBtn').addEventListener('click',()=>openForm('loan'));$('#closeDialog').addEventListener('click',()=>$('#formDialog').close());$('#cancelDialog').addEventListener('click',()=>$('#formDialog').close());
  $('#bookSearch').addEventListener('input',renderBooks);$('#bookFilter').addEventListener('change',renderBooks);$('#studentSearch').addEventListener('input',renderStudents);$('#loanSearch').addEventListener('input',renderLoans);$('#loanFilter').addEventListener('change',renderLoans);
  const hour=new Date().getHours();$('#todayLabel').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();$('#pageTitle').textContent=hour<12?'Good morning, librarian':hour<17?'Good afternoon, librarian':'Good evening, librarian';render();
})();
