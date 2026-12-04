import{t as e}from"./rolldown-runtime-B8xr6ykz.js";import"./modulepreload-polyfill-P2Xu9kJm.js";import{n as t,t as n}from"./supabase-C6x7i76j.js";e((()=>{n(),document.addEventListener(`DOMContentLoaded`,()=>{let e=`../../../pages/auth/login.html`,n=null,r=e=>document.getElementById(e);async function i(){try{let{data:{session:r},error:i}=await t.auth.getSession();if(i)throw i;if(!r){window.location.replace(e);return}n=r.user,await a(),await o(),f(),p(),h(),b(),await s()}catch(e){console.error(`GP Dashboard initialization error:`,e),alert(e.message||`Unable to load the GP Officer Dashboard.`)}}async function a(){let{data:i,error:a}=await t.from(`profiles`).select(`id, full_name, email, phone, role`).eq(`id`,n.id).single();if(a)throw a;if(!i||i.role!==`gp_officer`){await t.auth.signOut(),window.location.replace(e);return}let o=i.full_name||`GP Officer`;r(`officerName`).textContent=o,r(`welcomeName`).textContent=o,r(`profileName`).textContent=o,r(`profileEmail`).textContent=i.email||n.email||`Not available`,r(`profilePhone`).textContent=i.phone||`Not available`}async function o(){let{data:e,error:i}=await t.from(`officer_assignments`).select(`officer_level, state, district, block, gram_panchayat`).eq(`officer_id`,n.id).single();if(i)throw i;if(!e||e.officer_level!==`gp`)throw Error(`No valid GP Officer assignment was found.`);r(`officerState`).textContent=e.state||`Not assigned`,r(`officerDistrict`).textContent=e.district||`Not assigned`,r(`officerBlock`).textContent=e.block||`Not assigned`,r(`officerGP`).textContent=e.gram_panchayat||`Not assigned`,r(`profileGP`).textContent=e.gram_panchayat||`Not assigned`}async function s(){await Promise.all([c(),l(),u(),d()])}async function c(){let e=r(`applicationsTable`),n=r(`recentApplicationsTable`),{data:i,error:a}=await t.from(`applications`).select(`id, application_number, service_name, status, applicant_name, created_at`).order(`created_at`,{ascending:!1});if(a){console.error(`Applications error:`,a),g(e,5,`Unable to load applications.`),g(n,5,`Unable to load applications.`);return}let o=i||[];r(`totalApplications`).textContent=o.length,r(`pendingApplications`).textContent=o.filter(e=>[`pending`,`under_review`].includes(e.status)).length,o.length?(e.innerHTML=o.map(e=>`
            <tr>
                <td>${_(e.application_number||`N/A`)}</td>
                <td>${_(e.applicant_name||`N/A`)}</td>
                <td>${_(e.service_name||`N/A`)}</td>
                <td>${v(e.status)}</td>
                <td>${y(e.created_at)}</td>
            </tr>
        `).join(``),n.innerHTML=o.slice(0,5).map(e=>`
            <tr>
                <td>${_(e.application_number||`N/A`)}</td>
                <td>${_(e.applicant_name||`N/A`)}</td>
                <td>${_(e.service_name||`N/A`)}</td>
                <td>${v(e.status)}</td>
                <td>${y(e.created_at)}</td>
            </tr>
        `).join(``)):(g(e,5,`No applications found.`),g(n,5,`No applications found.`))}async function l(){let e=r(`complaintsTable`),{data:n,error:i}=await t.from(`complaints`).select(`id, tracking_id, subject, status, created_at`).order(`created_at`,{ascending:!1});if(i){console.error(`Complaints error:`,i),g(e,4,`Unable to load complaints.`);return}let a=n||[];r(`totalComplaints`).textContent=a.length,r(`openComplaints`).textContent=a.filter(e=>[`open`,`pending`,`under_review`].includes(e.status)).length,a.length?e.innerHTML=a.map(e=>`
            <tr>
                <td>${_(e.tracking_id||`N/A`)}</td>
                <td>${_(e.subject||`N/A`)}</td>
                <td>${v(e.status)}</td>
                <td>${y(e.created_at)}</td>
            </tr>
        `).join(``):g(e,4,`No complaints found.`)}async function u(){let e=r(`residentsTable`),{data:n,error:i}=await t.from(`profiles`).select(`id, full_name, email, phone`).eq(`role`,`resident`).order(`full_name`,{ascending:!0});if(i){console.error(`Residents error:`,i),g(e,3,`Unable to load residents.`);return}let a=n||[];a.length?e.innerHTML=a.map(e=>`
            <tr>
                <td>${_(e.full_name||`N/A`)}</td>
                <td>${_(e.email||`N/A`)}</td>
                <td>${_(e.phone||`N/A`)}</td>
            </tr>
        `).join(``):g(e,3,`No residents found.`)}async function d(){let e=r(`noticesList`),{data:n,error:i}=await t.from(`notices`).select(`*`).order(`created_at`,{ascending:!1});i?(console.error(`Notices error:`,i),e.innerHTML=`<p class="empty-state">Unable to load notices.</p>`):e.innerHTML=!n||!n.length?`<p class="empty-state">No notices available.</p>`:n.map(e=>`
            <div class="notice-item">
                <h4>${_(e.title||`Public Notice`)}</h4>
                <p>${_(e.content||e.message||``)}</p>
                <small>${y(e.created_at)}</small>
            </div>
        `).join(``)}function f(){let e=document.querySelectorAll(`.nav-link[data-section]`),t=document.querySelectorAll(`.dashboard-section`);e.forEach(n=>{n.addEventListener(`click`,i=>{i.preventDefault();let a=n.dataset.section;e.forEach(e=>e.classList.remove(`active`)),n.classList.add(`active`),t.forEach(e=>e.classList.remove(`active`));let o=r(a+`Section`);o&&o.classList.add(`active`),r(`pageTitle`).textContent=n.querySelector(`span`).textContent,m()})}),document.querySelectorAll(`[data-open-section]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.openSection,n=document.querySelector(`.nav-link[data-section="${t}"]`);n&&n.click()})})}function p(){r(`menuToggle`).addEventListener(`click`,()=>{r(`sidebar`).classList.toggle(`open`),r(`sidebarOverlay`).classList.toggle(`show`)}),r(`sidebarOverlay`).addEventListener(`click`,m)}function m(){r(`sidebar`).classList.remove(`open`),r(`sidebarOverlay`).classList.remove(`show`)}function h(){r(`logoutButton`).addEventListener(`click`,async()=>{if(!confirm(`Are you sure you want to logout?`))return;let{error:n}=await t.auth.signOut();n?(alert(`Unable to logout. Please try again.`),console.error(`Logout error:`,n)):window.location.replace(e)})}function g(e,t,n){e.innerHTML=`
            <tr>
                <td colspan="${t}" class="empty-state">
                    ${_(n)}
                </td>
            </tr>
        `}function _(e){return String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#039;`})[e])}function v(e){let t=String(e||`unknown`).toLowerCase();return`
            <span class="status-badge status-${_(t)}">
                ${_(t.replace(/_/g,` `))}
            </span>
        `}function y(e){if(!e)return`N/A`;let t=new Date(e);return Number.isNaN(t.getTime())?`N/A`:t.toLocaleDateString(`en-IN`,{day:`2-digit`,month:`short`,year:`numeric`})}function b(){r(`currentDate`).textContent=new Date().toLocaleDateString(`en-IN`,{day:`2-digit`,month:`short`,year:`numeric`})}i()})}))();