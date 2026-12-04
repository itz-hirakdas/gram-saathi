import{t as e}from"./rolldown-runtime-B8xr6ykz.js";import"./modulepreload-polyfill-P2Xu9kJm.js";import{n as t,t as n}from"./supabase-C6x7i76j.js";e((()=>{n(),document.addEventListener(`DOMContentLoaded`,()=>{let e=null,n=!1,r=[],i=[],a=[],o=[],s=[],c=[],l=[],u=[],d=e=>document.getElementById(e);function f(e){return String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}function p(e){return e?new Date(e).toLocaleDateString(`en-IN`,{day:`2-digit`,month:`short`,year:`numeric`}):`N/A`}function m(e){return(e||`Admin`).trim().split(/\s+/).slice(0,2).map(e=>e[0].toUpperCase()).join(``)}function h(e,t=!1){let n=d(`dashboardMessage`);n&&(n.hidden=!1,n.textContent=e,n.className=t?`dashboard-message error`:`dashboard-message`)}function g(){let e=d(`dashboardMessage`);e&&(e.hidden=!0)}function _(e,t,n=!0){let r=d(e);r&&(r.hidden=!1,r.textContent=t,r.className=n?`profile-message success`:`profile-message error`)}function v(e,t){console.error(`${e} error:`,{message:t?.message,details:t?.details,hint:t?.hint,code:t?.code})}function y(e,t){let n=d(e);n&&(n.textContent=t)}function b(e){let t=(e||`pending`).toLowerCase(),n=`pending`;[`approved`,`published`,`resolved`,`closed`].includes(t)?n=`approved`:t===`rejected`?n=`rejected`:[`in_progress`,`under_review`].includes(t)?n=`in-progress`:[`admin`,`resident`].includes(t)&&(n=`role-${t}`);let r=t.replace(/_/g,` `).replace(/\b\w/g,e=>e.toUpperCase());return`<span class="status ${n}">${f(r)}</span>`}function x(e,t,n){e&&(e.disabled=t,e.textContent=t?`Please wait...`:n)}d(`currentDate`)&&(d(`currentDate`).textContent=p(new Date));let{data:S}=t.auth.onAuthStateChange((e,t)=>{e!==`SIGNED_OUT`&&t||C()});function C(){n||(n=!0,window.location.replace(`../../../pages/auth/login.html`))}async function w(){let{data:{user:n},error:r}=await t.auth.getUser();if(r)throw r;if(!n)return C(),!1;let{data:i,error:a}=await t.from(`profiles`).select(`id, full_name, email, phone, role`).eq(`id`,n.id).maybeSingle();if(a)throw a;return i?i.role===`admin`?(e=i,T(i),!0):(alert(`Access denied. Administrator privileges are required.`),await t.auth.signOut(),C(),!1):(console.error(`Admin profile not found for Auth UID:`,n.id),alert(`Your Google account is authenticated, but its admin profile was not found.`),await t.auth.signOut(),C(),!1)}function T(e){let t=e.full_name||`Administrator`;document.querySelectorAll(`[data-admin-name]`).forEach(e=>{e.textContent=t}),document.querySelectorAll(`.resident-initials`).forEach(e=>{e.textContent=m(t)}),y(`welcomeAdminName`,t),d(`adminProfileName`)&&(d(`adminProfileName`).textContent=t),d(`adminProfileEmail`)&&(d(`adminProfileEmail`).textContent=e.email||`Not provided`),d(`adminProfilePhone`)&&(d(`adminProfilePhone`).textContent=e.phone||`Not provided`)}let E={gp:`GP Officer`,block:`Block Officer`,district:`District Officer`,state:`State Officer`};async function D(){try{let{data:e,error:n}=await t.from(`wb_districts`).select(`district`).order(`district`);if(n)throw n;let{data:r,error:i}=await t.from(`wb_locations`).select(`district, block, gram_panchayat`).order(`district`).order(`block`).order(`gram_panchayat`);if(i)throw i;u=e||[],l=r||[];let a=d(`officerDistrict`);a&&(a.innerHTML=`<option value="">Select District</option>`,u.forEach(e=>{let t=document.createElement(`option`);t.value=e.district,t.textContent=e.district,a.appendChild(t)}),a.disabled=!1)}catch(e){v(`Load West Bengal locations`,e),_(`officerMessage`,`Unable to load West Bengal locations. Please refresh the page.`,!1)}}d(`officerDistrict`)?.addEventListener(`change`,()=>{let e=d(`officerDistrict`).value,t=d(`officerBlock`),n=d(`officerGP`);t.innerHTML=`<option value="">Select Block</option>`,n.innerHTML=`<option value="">Select Gram Panchayat</option>`,t.disabled=!0,n.disabled=!0,e&&([...new Set(l.filter(t=>t.district===e).map(e=>e.block))].sort().forEach(e=>{let n=document.createElement(`option`);n.value=e,n.textContent=e,t.appendChild(n)}),t.disabled=!1)}),d(`officerBlock`)?.addEventListener(`change`,()=>{let e=d(`officerDistrict`).value,t=d(`officerBlock`).value,n=d(`officerGP`);n.innerHTML=`<option value="">Select Gram Panchayat</option>`,n.disabled=!0,e&&t&&([...new Set(l.filter(n=>n.district===e&&n.block===t).map(e=>e.gram_panchayat))].sort().forEach(e=>{let t=document.createElement(`option`);t.value=e,t.textContent=e,n.appendChild(t)}),n.disabled=!1)});function O(){let e=d(`officerLevel`)?.value||``,t={officerDistrictGroup:[`gp`,`block`,`district`].includes(e),officerBlockGroup:[`gp`,`block`].includes(e),officerGPGroup:e===`gp`};Object.entries(t).forEach(([e,t])=>{let n=d(e);n&&(n.hidden=!t)}),t.officerDistrictGroup||(d(`officerDistrict`).value=``),t.officerBlockGroup||(d(`officerBlock`).value=``),t.officerGPGroup||(d(`officerGP`).value=``),t.officerBlockGroup||(d(`officerBlock`).disabled=!0),t.officerGPGroup||(d(`officerGP`).disabled=!0),d(`officerDistrict`)&&(d(`officerDistrict`).required=t.officerDistrictGroup),d(`officerBlock`)&&(d(`officerBlock`).required=t.officerBlockGroup),d(`officerGP`)&&(d(`officerGP`).required=t.officerGPGroup)}d(`officerLevel`)?.addEventListener(`change`,O),O();async function k(e){e.preventDefault();let n=d(`officerLevel`).value,r={full_name:d(`officerFullName`).value.trim(),email:d(`officerEmail`).value.trim(),password:d(`officerPassword`).value,phone:d(`officerPhone`).value.trim(),officer_level:n,state:d(`officerState`).value.trim(),district:d(`officerDistrict`).value.trim(),block:d(`officerBlock`).value.trim(),gram_panchayat:d(`officerGP`).value.trim()};if(!n){_(`officerMessage`,`Please select an officer level.`,!1);return}let i=d(`createOfficerButton`);x(i,!0,`Create Officer Account`);try{let{data:e,error:i}=await t.functions.invoke(`create-officer`,{body:r});if(i)throw i;if(!e?.success)throw Error(e?.error||`Officer creation failed.`);d(`officerForm`).reset(),O(),_(`officerMessage`,`${E[n]} account created successfully.`),await A()}catch(e){v(`Create officer`,e),_(`officerMessage`,e.message||`Unable to create officer account.`,!1)}finally{x(i,!1,`Create Officer Account`)}}d(`officerForm`)?.addEventListener(`submit`,k);async function A(){let e=d(`officersTableBody`);e&&(e.innerHTML=`
                <tr><td colspan="4">Loading officers...</td></tr>
            `);try{let{data:e,error:n}=await t.from(`officer_assignments`).select(`
                        id,
                        officer_id,
                        officer_level,
                        state,
                        district,
                        block,
                        gram_panchayat,
                        created_at
                    `).order(`created_at`,{ascending:!1});if(n)throw n;let r=e||[],i={};if(r.length>0){let e=r.map(e=>e.officer_id),{data:n,error:a}=await t.from(`profiles`).select(`id, full_name, email`).in(`id`,e);if(a)throw a;i=Object.fromEntries((n||[]).map(e=>[e.id,e]))}c=r.map(e=>({...e,profile:i[e.officer_id]||null})),j()}catch(t){throw v(`Load officers`,t),e&&(e.innerHTML=`
                    <tr>
                        <td colspan="4">Unable to load officers.</td>
                    </tr>
                `),t}}function j(){let e=d(`officersTableBody`);e&&(e.replaceChildren(),c.length?c.forEach(t=>{let n=t.profile||{},r=[t.gram_panchayat,t.block,t.district,t.state].filter(Boolean).join(`, `),i=document.createElement(`tr`);i.innerHTML=`
                <td>${f(n.full_name||`N/A`)}</td>
                <td>${f(n.email||`N/A`)}</td>
                <td>${f(E[t.officer_level]||t.officer_level)}</td>
                <td>${f(r||`N/A`)}</td>
            `,e.appendChild(i)}):e.innerHTML=`
                <tr>
                    <td colspan="4">No officers registered yet.</td>
                </tr>
            `)}async function M(){let{data:e,error:n}=await t.from(`profiles`).select(`id, full_name, email, phone, role, created_at`).order(`created_at`,{ascending:!1});if(n)throw n;r=e||[];let i=r.filter(e=>e.role===`resident`);y(`totalResidents`,i.length),L(),re(i)}async function N(){let e=d(`locationRequestsTableBody`);if(!e)return;let n=d(`locationRequestStatusFilter`)?.value||`pending`,r=t.from(`resident_location_change_requests`).select(`*`).order(`created_at`,{ascending:!1});n!==`all`&&(r=r.eq(`status`,n));let{data:i,error:a}=await r;if(a)throw a;if(!i||i.length===0){e.innerHTML=`
                <tr>
                    <td colspan="6">No location change requests found.</td>
                </tr>
            `;return}let o=[...new Set(i.map(e=>e.resident_id))],{data:s,error:c}=await t.from(`profiles`).select(`id, full_name, email`).in(`id`,o);if(c)throw c;let l=new Map((s||[]).map(e=>[e.id,e])),u=(e,t)=>[e[`${t}_village`],e[`${t}_gram_panchayat`],e[`${t}_block`],e[`${t}_district`],e[`${t}_state`]].filter(Boolean).map(e=>f(e)).join(`, `);e.innerHTML=i.map(e=>{let t=l.get(e.resident_id),n=t?.full_name||`Unknown Resident`,r=t?.email||`No email`,i=e.created_at?new Date(e.created_at).toLocaleDateString(`en-IN`):`—`;return`
                <tr>
                    <td>
                        <strong>${f(n)}</strong><br>
                        <small>${f(r)}</small>
                    </td>

                    <td>${u(e,`current`)}</td>

                    <td>${u(e,`requested`)}</td>

                    <td>${i}</td>

                    <td>
                        <span class="status-badge ${f(e.status)}">
                            ${f(e.status)}
                        </span>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="btn btn-primary"
                            data-location-request-id="${f(e.id)}">
                            Review
                        </button>
                    </td>
                </tr>
            `}).join(``)}async function P(e){let n=d(`locationRequestDetailsPanel`),r=d(`locationRequestDetailsContent`);if(!n||!r)return;r.innerHTML=`Loading request details...`,n.hidden=!1;let{data:i,error:a}=await t.from(`resident_location_change_requests`).select(`*`).eq(`id`,e).single();if(a){console.error(`Unable to load location request:`,a),r.textContent=`Unable to load request details.`;return}let{data:o,error:s}=await t.from(`profiles`).select(`full_name, email, phone`).eq(`id`,i.resident_id).maybeSingle();s&&console.error(`Unable to load resident:`,s);let c=e=>[i[`${e}_village`],i[`${e}_gram_panchayat`],i[`${e}_block`],i[`${e}_district`],i[`${e}_state`]].filter(Boolean).map(e=>f(e)).join(`, `),l=i.status===`pending`;r.innerHTML=`
            <div class="request-details">

                <h3>Resident Information</h3>
                <p><strong>Name:</strong> ${f(o?.full_name||`Unknown`)}</p>
                <p><strong>Email:</strong> ${f(o?.email||`Not available`)}</p>
                <p><strong>Phone:</strong> ${f(o?.phone||`Not available`)}</p>

                <hr>

                <h3>Current Location</h3>
                <p>${c(`current`)}</p>

                <h3>Requested Location</h3>
                <p>${c(`requested`)}</p>

                <p><strong>Status:</strong> ${f(i.status)}</p>

                ${l?`
                    <label for="locationRequestAdminMessage">
                        Admin Message (optional for approval, required for rejection)
                    </label>

                    <textarea
                        id="locationRequestAdminMessage"
                        rows="3"
                        placeholder="Enter a message for the resident..."
                    ></textarea>

                    <div class="admin-toolbar">
                        <button
                            type="button"
                            class="btn btn-primary"
                            data-approve-location-request="${f(i.id)}">
                            Approve Request
                        </button>

                        <button
                            type="button"
                            class="btn btn-danger"
                            data-reject-location-request="${f(i.id)}">
                            Reject Request
                        </button>
                    </div>
                `:`
                    <p><strong>Admin Message:</strong>
                        ${f(i.admin_message||`No message`)}
                    </p>
                `}

            </div>
        `}async function F(n){if(confirm(`Are you sure you want to approve this location change?`))try{let{data:r,error:i}=await t.from(`resident_location_change_requests`).select(`*`).eq(`id`,n).eq(`status`,`pending`).single();if(i)throw i;let{data:a,error:o}=await t.from(`profiles`).update({state:r.requested_state,district:r.requested_district,block:r.requested_block,gram_panchayat:r.requested_gram_panchayat,village:r.requested_village,village_lgd_code:null}).eq(`id`,r.resident_id).select(`id, state, district, block, gram_panchayat, village`).maybeSingle();if(o)throw o;if(!a)throw Error(`No resident profile was updated. Please check the admin permissions and resident ID.`);let{error:s}=await t.from(`resident_location_change_requests`).update({status:`approved`,reviewed_by:e.id,reviewed_at:new Date().toISOString(),admin_message:d(`locationRequestAdminMessage`)?.value.trim()||null}).eq(`id`,n).eq(`status`,`pending`);if(s)throw Error(`The resident's location was updated, but the request status could not be updated. Please check Supabase.`);alert(`Location change request approved successfully!`),await N(),d(`locationRequestDetailsPanel`).hidden=!0}catch(e){console.error(`Approval error:`,e),alert(e.message||`Unable to approve this request.`)}}async function I(n){let r=d(`locationRequestAdminMessage`)?.value.trim()||``;if(!r)alert(`Please enter a reason before rejecting this request.`);else if(confirm(`Are you sure you want to reject this location change request?`))try{let{data:i,error:a}=await t.from(`resident_location_change_requests`).select(`id`).eq(`id`,n).eq(`status`,`pending`).single();if(a)throw a;let{error:o}=await t.from(`resident_location_change_requests`).update({status:`rejected`,admin_message:r,reviewed_by:e.id,reviewed_at:new Date().toISOString()}).eq(`id`,i.id).eq(`status`,`pending`);if(o)throw o;alert(`Location change request rejected successfully!`),await N(),d(`locationRequestDetailsPanel`).hidden=!0}catch(e){console.error(`Rejection error:`,e),alert(e.message||`Unable to reject this request.`)}}function L(){let e=d(`residentsTableBody`);if(!e)return;let t=(d(`residentSearch`)?.value||``).toLowerCase(),n=d(`residentRoleFilter`)?.value||`all`,i=r.filter(e=>{let r=(e.full_name||``).toLowerCase().includes(t)||(e.email||``).toLowerCase().includes(t),i=n===`all`||e.role===n;return r&&i});e.replaceChildren(),i.length?i.forEach(t=>{let n=document.createElement(`tr`);n.innerHTML=`
                <td>${f(t.full_name||`Not provided`)}</td>
                <td>${f(t.email||`N/A`)}</td>
                <td>${f(t.phone||`N/A`)}</td>
                <td></td>
                <td>${p(t.created_at)}</td>
            `,n.children[3].innerHTML=b(t.role),e.appendChild(n)}):e.innerHTML=`
                <tr><td colspan="5">No matching accounts found.</td></tr>
            `}d(`residentSearch`)?.addEventListener(`input`,L),d(`residentRoleFilter`)?.addEventListener(`change`,L);async function R(){let{data:e,error:n}=await t.from(`applications`).select(`
                id,
                user_id,
                application_number,
                service_name,
                status,
                applicant_name,
                applicant_phone,
                application_details,
                admin_message,
                status_updated_at,
                created_at
            `).order(`created_at`,{ascending:!1});if(n)throw n;i=e||[];let r=i.filter(e=>e.status===`pending`).length;y(`totalApplications`,i.length),y(`pendingApplications`,r),y(`reportApproved`,i.filter(e=>e.status===`approved`).length),y(`reportRejected`,i.filter(e=>e.status===`rejected`).length),B(),V(),H()}function z(e){return r.find(t=>t.id===e)?.full_name||e||`Unknown`}function B(){let e=d(`applicationsTableBody`);if(!e)return;let t=(d(`applicationSearch`)?.value||``).toLowerCase(),n=d(`applicationStatusFilter`)?.value||`all`,r=i.filter(e=>{let r=(e.application_number||``).toLowerCase().includes(t)||(e.service_name||``).toLowerCase().includes(t)||(e.applicant_name||``).toLowerCase().includes(t),i=n===`all`||e.status===n;return r&&i});e.replaceChildren(),r.length?r.forEach(t=>{let n=document.createElement(`tr`);n.innerHTML=`
                <td>${f(t.application_number||`N/A`)}</td>
                <td>${f(t.applicant_name||z(t.user_id))}</td>
                <td>${f(t.service_name||`N/A`)}</td>
                <td>${p(t.created_at)}</td>
                <td>${b(t.status)}</td>
                <td>
                    <button class="btn-secondary admin-action"
                        data-action="view-application"
                        data-id="${f(t.id)}">
                        View
                    </button>
                </td>
            `,e.appendChild(n)}):e.innerHTML=`
                <tr><td colspan="6">No applications found.</td></tr>
            `}function V(){let e=d(`recentApplicationsBody`);if(!e)return;e.replaceChildren();let t=i.slice(0,5);t.length?t.forEach(t=>{let n=document.createElement(`tr`);n.innerHTML=`
                <td>${f(t.application_number||`N/A`)}</td>
                <td>${f(t.service_name||`N/A`)}</td>
                <td>${p(t.created_at)}</td>
                <td>${b(t.status)}</td>
            `,e.appendChild(n)}):e.innerHTML=`
                <tr><td colspan="4">No applications available.</td></tr>
            `}function H(){let e=d(`applicationReport`);e&&(e.innerHTML=[`pending`,`in_progress`,`approved`,`rejected`].map(e=>{let t=i.filter(t=>t.status===e).length;return`
                <div class="report-row">
                    <span>${f(e.replace(`_`,` `).toUpperCase())}</span>
                    <strong>${t}</strong>
                </div>
            `}).join(``))}d(`applicationSearch`)?.addEventListener(`input`,B),d(`applicationStatusFilter`)?.addEventListener(`change`,B);async function U(e){let n=i.find(t=>t.id===e);if(!n)return;let r=d(`applicationDetailsPanel`),a=d(`applicationDetailsContent`);if(!r||!a){alert(`Application details panel was not found.`);return}a.innerHTML=`
            <div class="admin-detail">

                <div class="application-detail-header">
                    <h3>Application Information</h3>
                    <button type="button"
                        class="btn-secondary"
                        id="closeApplicationDetails">
                        Close
                    </button>
                </div>

                <p><strong>Application Number:</strong>
                    ${f(n.application_number||`N/A`)}
                </p>

                <p><strong>Resident:</strong>
                    ${f(n.applicant_name||z(n.user_id))}
                </p>

                <p><strong>Phone:</strong>
                    ${f(n.applicant_phone||`N/A`)}
                </p>

                <p><strong>Service:</strong>
                    ${f(n.service_name||`N/A`)}
                </p>

                <p><strong>Submitted:</strong>
                    ${p(n.created_at)}
                </p>

                <p><strong>Application Details:</strong></p>

                <div class="application-description">
                    ${f(n.application_details||`No details provided.`)}
                </div>

                <p><strong>Current Status:</strong>
                    ${b(n.status)}
                </p>

                <p><strong>Last Updated:</strong>
                    ${p(n.status_updated_at)}
                </p>

                <hr>

                <h3>Update Application</h3>

                <label for="applicationNewStatus">Application Status</label>

                <select id="applicationNewStatus">
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>

                <label for="applicationAdminMessage">
                    Message / Remarks for Resident
                </label>

                <textarea
                    id="applicationAdminMessage"
                    rows="5"
                    placeholder="Enter an update, instructions, or rejection reason..."
                ></textarea>

                <p class="application-message-note">
                    This message will be visible to the resident.
                </p>

                <div class="application-detail-actions">

                    <button type="button"
                        class="btn-primary"
                        id="updateApplicationStatus">
                        Save Changes
                    </button>

                    <button type="button"
                        class="btn-secondary"
                        id="cancelApplicationDetails">
                        Cancel
                    </button>

                </div>

                <p id="applicationUpdateMessage" hidden></p>

            </div>
        `,d(`applicationNewStatus`).value=n.status||`pending`,d(`applicationAdminMessage`).value=n.admin_message||``,r.hidden=!1;function o(){r.hidden=!0}d(`closeApplicationDetails`).addEventListener(`click`,o),d(`cancelApplicationDetails`).addEventListener(`click`,o),d(`updateApplicationStatus`).addEventListener(`click`,async()=>{let r=d(`applicationNewStatus`).value,i=d(`applicationAdminMessage`).value.trim(),a=r!==n.status,s=i!==(n.admin_message||``);if(!a&&!s){alert(`No changes have been made.`);return}if(r===`rejected`&&!i){alert(`Please provide a reason before rejecting an application.`),d(`applicationAdminMessage`).focus();return}if(!confirm(`Save application changes?\n\nNew status: ${r.replace(`_`,` `)}`))return;let c=d(`updateApplicationStatus`),l=d(`applicationUpdateMessage`);x(c,!0,`Save Changes`);try{let{error:a}=await t.from(`applications`).update({status:r,admin_message:i||null,status_updated_at:new Date().toISOString()}).eq(`id`,e);if(a)throw a;let s=`Your application ${n.application_number||``} has been updated. New status: ${r.replace(`_`,` `)}.`+(i?` Message from administrator: ${i}`:``),{error:c}=await t.from(`notifications`).insert({user_id:n.user_id,title:`Application Updated`,message:s,is_read:!1});await R(),c?(v(`Application notification`,c),alert(`Application updated successfully, but the resident notification could not be sent: `+c.message)):alert(`Application updated and resident notified successfully.`),o()}catch(e){v(`Application update`,e),l.hidden=!1,l.textContent=e.message||`Unable to update application.`,l.className=`profile-message error`}finally{c.isConnected&&x(c,!1,`Save Changes`)}}),r.scrollIntoView({behavior:`smooth`,block:`start`})}async function W(){let{data:e,error:n}=await t.from(`complaints`).select(`id, tracking_id, user_id, subject, description, status, admin_reply, created_at`).order(`created_at`,{ascending:!1});if(n)throw n;a=e||[],console.log(`ADMIN COMPLAINT DATA:`,e),console.log(`TOTAL COMPLAINTS:`,a.length),y(`openComplaints`,a.filter(e=>[`open`,`in_progress`].includes(e.status)).length),y(`reportResolved`,a.filter(e=>[`resolved`,`closed`].includes(e.status)).length),G()}function G(){let e=d(`complaintsTableBody`);if(!e)return;let t=(d(`complaintSearch`)?.value||``).toLowerCase(),n=d(`complaintStatusFilter`)?.value||`all`,r=a.filter(e=>((e.tracking_id||``).toLowerCase().includes(t)||(e.subject||``).toLowerCase().includes(t)||(e.description||``).toLowerCase().includes(t))&&(n===`all`||e.status===n));e.replaceChildren(),r.length?r.forEach(t=>{let n=document.createElement(`tr`);n.innerHTML=`
                <td>
                    <span class="complaint-tracking-id">
                        ${f(t.tracking_id||`N/A`)}
                    </span>
                </td>
                <td>${f(t.subject||`N/A`)}</td>
                <td>${f(z(t.user_id))}</td>
                <td>${p(t.created_at)}</td>
                <td>${b(t.status)}</td>
                <td>
                    <button class="btn-secondary admin-action"
                        data-action="view-complaint"
                        data-id="${f(t.id)}">
                        View
                    </button>
                </td>
            `,e.appendChild(n)}):e.innerHTML=`
                <tr><td colspan="6">No complaints found.</td></tr>
            `}d(`complaintSearch`)?.addEventListener(`input`,G),d(`complaintStatusFilter`)?.addEventListener(`change`,G);async function K(e){let n=a.find(t=>t.id===e);if(!n)return;let r=d(`complaintDetailsPanel`),i=d(`complaintDetailsContent`);r&&i&&(i.innerHTML=`
            <div class="admin-complaint-details">

                <div class="complaint-details-header">
                    <div>
                        <span class="complaint-details-eyebrow">
                            COMPLAINT INFORMATION
                        </span>
                        <h2>Complaint Details</h2>
                        <p>Review and manage this resident complaint.</p>
                    </div>
                </div>

                <div class="complaint-tracking-card">
                    <div>
                        <span>COMPLAINT TRACKING ID</span>
                        <strong>${f(n.tracking_id||`N/A`)}</strong>
                    </div>
                    <span class="complaint-tracking-icon">#</span>
                </div>

                <div class="complaint-details-grid">

                    <div class="complaint-info-card">
                        <span>Subject</span>
                        <strong>${f(n.subject||`N/A`)}</strong>
                    </div>

                    <div class="complaint-info-card">
                        <span>Resident</span>
                        <strong>${f(z(n.user_id))}</strong>
                    </div>

                    <div class="complaint-info-card">
                        <span>Date Submitted</span>
                        <strong>${p(n.created_at)}</strong>
                    </div>

                    <div class="complaint-info-card">
                        <span>Current Status</span>
                        <strong>${b(n.status)}</strong>
                    </div>

                </div>

                <div class="complaint-description-card">
                    <h3>Complaint Description</h3>
                    <p>${f(n.description||`No description provided.`)}</p>
                </div>

                <div class="complaint-update-card">
                    <h3>Update Complaint Status</h3>
                    <p>Choose the latest status for this complaint.</p>

                    <label for="complaintNewStatus">New Status</label>

                    <select id="complaintNewStatus">
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>

                    <label for="complaintAdminReply">Reply to Resident</label>

                    <textarea
                        id="complaintAdminReply"
                        rows="5"
                        placeholder="Write an update or response for the resident..."
                    ></textarea>

                    <button class="btn-primary" id="updateComplaintStatus">
                        Update Complaint
                    </button>
                </div>

            </div>
        `,d(`complaintNewStatus`).value=n.status||`open`,d(`complaintAdminReply`).value=n.admin_reply||``,r.hidden=!1,d(`updateComplaintStatus`).addEventListener(`click`,async()=>{let i=d(`complaintNewStatus`).value,a=d(`complaintAdminReply`).value.trim();if(confirm(`Change complaint status to ${i}?`))try{let{error:o}=await t.from(`complaints`).update({status:i,admin_reply:a||n.admin_reply||null}).eq(`id`,e);if(o)throw o;let{data:s,error:c}=await t.functions.invoke(`send-complaint-update`,{body:{complaint_id:e}});if(console.log(`Complaint ID sent for email:`,e),console.log(`Complaint record:`,n),c){console.error(`Complaint email error:`,c);try{let e=await c.context.json();console.error(`EDGE FUNCTION RESPONSE:`,e)}catch(e){console.error(`Could not read Edge Function response:`,e)}alert(`Complaint updated, but email notification could not be sent.`)}else s?.error&&(console.error(`Complaint email error:`,s.error),alert(`Complaint updated, but email notification failed.`));alert(`Complaint status updated.`),await W(),r.hidden=!0}catch(e){v(`Complaint update`,e),alert(`Unable to update complaint. Check admin database permissions.`)}}),r.scrollIntoView({behavior:`smooth`,block:`start`}))}async function q(){let{data:e,error:n}=await t.from(`government_schemes`).select(`*`).order(`created_at`,{ascending:!1});if(n)throw n;o=e||[],J()}function J(){let e=d(`adminSchemesList`);e&&(o.length?e.innerHTML=o.map(e=>`
            <div class="admin-list-item">
                <div>
                    <h3>${f(e.title)}</h3>
                    <p>${f(e.category||`General`)}</p>
                    ${b(e.published?`published`:`unpublished`)}
                </div>

                <div class="admin-item-actions">
                    <button class="btn-secondary admin-action"
                        data-action="edit-scheme"
                        data-id="${f(e.id)}">Edit</button>

                    <button class="btn-secondary admin-action"
                        data-action="delete-scheme"
                        data-id="${f(e.id)}">Delete</button>
                </div>
            </div>
        `).join(``):e.textContent=`No schemes found.`)}function Y(){d(`schemeForm`)?.reset(),d(`schemeId`).value=``,d(`saveSchemeButton`).textContent=`Save Scheme`,d(`cancelSchemeEdit`).hidden=!0}d(`schemeForm`)?.addEventListener(`submit`,async e=>{e.preventDefault();let n=d(`schemeId`).value,r={title:d(`schemeTitle`).value.trim(),category:d(`schemeCategory`).value.trim(),description:d(`schemeDescription`).value.trim(),eligibility:d(`schemeEligibility`).value.trim(),benefits:d(`schemeBenefits`).value.trim(),documents_required:d(`schemeDocuments`).value.trim(),application_link:d(`schemeLink`).value.trim()||null,published:d(`schemePublished`).checked};if(!r.title||!r.category||!r.description){_(`schemeMessage`,`Please complete the required fields.`,!1);return}let i=d(`saveSchemeButton`);x(i,!0);try{let e;if(e=n?await t.from(`government_schemes`).update(r).eq(`id`,n):await t.from(`government_schemes`).insert(r),e.error)throw e.error;_(`schemeMessage`,`Scheme saved successfully.`),Y(),await q()}catch(e){v(`Save scheme`,e),_(`schemeMessage`,e.message||`Unable to save scheme.`,!1)}finally{x(i,!1,`Save Scheme`)}}),d(`cancelSchemeEdit`)?.addEventListener(`click`,Y);function X(e){let t=o.find(t=>t.id===e);t&&(d(`schemeId`).value=t.id,d(`schemeTitle`).value=t.title||``,d(`schemeCategory`).value=t.category||``,d(`schemeDescription`).value=t.description||``,d(`schemeEligibility`).value=t.eligibility||``,d(`schemeBenefits`).value=t.benefits||``,d(`schemeDocuments`).value=t.documents_required||``,d(`schemeLink`).value=t.application_link||``,d(`schemePublished`).checked=!!t.published,d(`saveSchemeButton`).textContent=`Update Scheme`,d(`cancelSchemeEdit`).hidden=!1,d(`schemeForm`).scrollIntoView({behavior:`smooth`}))}async function Z(e){if(!confirm(`Are you sure you want to delete this scheme?`))return;let{error:n}=await t.from(`government_schemes`).delete().eq(`id`,e);if(n)throw n;await q()}async function Q(){let{data:e,error:n}=await t.from(`notices`).select(`id, title, description, published, created_at`).order(`created_at`,{ascending:!1});if(n)throw n;s=e||[],ee()}function ee(){let e=d(`adminNoticesList`);e&&(s.length?e.innerHTML=s.map(e=>`
            <div class="admin-list-item">
                <div>
                    <h3>${f(e.title)}</h3>
                    <p>${f(e.description)}</p>
                    <small>${p(e.created_at)}</small>
                    <div>${b(e.published?`published`:`unpublished`)}</div>
                </div>

                <div class="admin-item-actions">
                    <button class="btn-secondary admin-action"
                        data-action="edit-notice"
                        data-id="${f(e.id)}">Edit</button>

                    <button class="btn-secondary admin-action"
                        data-action="delete-notice"
                        data-id="${f(e.id)}">Delete</button>
                </div>
            </div>
        `).join(``):e.textContent=`No notices found.`)}function $(){d(`noticeForm`)?.reset(),d(`noticeId`).value=``,d(`saveNoticeButton`).textContent=`Publish Notice`,d(`cancelNoticeEdit`).hidden=!0}d(`noticeForm`)?.addEventListener(`submit`,async e=>{e.preventDefault();let n=d(`noticeId`).value,r={title:d(`noticeTitle`).value.trim(),description:d(`noticeDescription`).value.trim(),published:d(`noticePublished`).checked};if(!r.title||!r.description){_(`noticeMessage`,`Please complete all fields.`,!1);return}let i=d(`saveNoticeButton`);x(i,!0);try{let e;if(e=n?await t.from(`notices`).update(r).eq(`id`,n):await t.from(`notices`).insert(r),e.error)throw e.error;_(`noticeMessage`,`Notice saved successfully.`),$(),await Q()}catch(e){v(`Save notice`,e),_(`noticeMessage`,e.message||`Unable to save notice.`,!1)}finally{x(i,!1,`Publish Notice`)}}),d(`cancelNoticeEdit`)?.addEventListener(`click`,$);function te(e){let t=s.find(t=>t.id===e);t&&(d(`noticeId`).value=t.id,d(`noticeTitle`).value=t.title||``,d(`noticeDescription`).value=t.description||``,d(`noticePublished`).checked=!!t.published,d(`saveNoticeButton`).textContent=`Update Notice`,d(`cancelNoticeEdit`).hidden=!1,d(`noticeForm`).scrollIntoView({behavior:`smooth`}))}async function ne(e){if(!confirm(`Are you sure you want to delete this notice?`))return;let{error:n}=await t.from(`notices`).delete().eq(`id`,e);if(n)throw n;await Q()}function re(e){let t=d(`notificationAudience`);if(!t)return;let n=t.value;t.innerHTML=`<option value="all">All Residents</option>`,e.forEach(e=>{let n=document.createElement(`option`);n.value=e.id,n.textContent=e.full_name||e.email||e.id,t.appendChild(n)}),[...t.options].some(e=>e.value===n)&&(t.value=n)}d(`adminNotificationForm`)?.addEventListener(`submit`,async e=>{e.preventDefault();let n=d(`notificationTitle`).value.trim(),i=d(`notificationMessage`).value.trim(),a=d(`notificationAudience`).value;if(!n||!i){_(`adminNotificationMessage`,`Enter a title and message.`,!1);return}let o=a===`all`?r.filter(e=>e.role===`resident`).map(e=>e.id):[a];if(!o.length){_(`adminNotificationMessage`,`No resident accounts found.`,!1);return}let s=d(`sendNotificationButton`);x(s,!0);try{let e=o.map(e=>({user_id:e,title:n,message:i,is_read:!1})),{error:r}=await t.from(`notifications`).insert(e);if(r)throw r;d(`adminNotificationForm`).reset(),_(`adminNotificationMessage`,`Notification sent to ${o.length} resident account(s).`)}catch(e){v(`Send notification`,e),_(`adminNotificationMessage`,e.message||`Unable to send notification.`,!1)}finally{x(s,!1,`Send Notification`)}}),document.addEventListener(`click`,async e=>{let t=e.target.closest(`[data-action]`);if(!t)return;let n=t.dataset.action,r=t.dataset.id;try{n===`view-application`&&U(r),n===`view-complaint`&&K(r),n===`edit-scheme`&&X(r),n===`delete-scheme`&&await Z(r),n===`edit-notice`&&te(r),n===`delete-notice`&&await ne(r)}catch(e){v(`Admin action`,e),alert(e.message||`This action could not be completed.`)}});function ie(){let e=document.querySelectorAll(`.page-view`),t=document.querySelectorAll(`.nav-link[data-page]`);function n(n){let r=d(n);r&&r.classList.contains(`page-view`)&&(e.forEach(e=>{e.classList.toggle(`active`,e.id===n)}),t.forEach(e=>{let t=e.dataset.page===n;e.classList.toggle(`active`,t),t?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`)}),d(`currentPageTitle`)&&(d(`currentPageTitle`).textContent=r.dataset.title||`Dashboard`),document.querySelector(`.main-content`)?.scrollTo({top:0,behavior:`smooth`}))}document.addEventListener(`click`,e=>{let t=e.target.closest(`a[href^="#"]`);if(!t)return;let r=t.getAttribute(`href`).substring(1);d(r)?.classList.contains(`page-view`)&&(e.preventDefault(),window.location.hash===`#${r}`?n(r):window.location.hash=r)}),window.addEventListener(`hashchange`,()=>{n(window.location.hash.substring(1)||`dashboard`)});let r=window.location.hash.substring(1);r&&d(r)?.classList.contains(`page-view`)||(r=`dashboard`,history.replaceState(null,``,`#dashboard`)),n(r)}d(`logoutButton`)?.addEventListener(`click`,async e=>{if(e.preventDefault(),n)return;let r=d(`logoutButton`);r.style.pointerEvents=`none`;try{let{error:e}=await t.auth.signOut();if(e)throw e;C()}catch(e){v(`Logout`,e),r.style.pointerEvents=`auto`,alert(`Unable to log out. Please try again.`)}});async function ae(){try{if(h(`Verifying administrator account...`),!await w())return;d(`locationRequestStatusFilter`)?.addEventListener(`change`,N),document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-location-request-id]`);if(t){P(t.dataset.locationRequestId);return}let n=e.target.closest(`[data-approve-location-request]`);if(n){F(n.dataset.approveLocationRequest);return}let r=e.target.closest(`[data-reject-location-request]`);r&&I(r.dataset.rejectLocationRequest)}),h(`Loading administrative data...`);let e=[[`Residents`,M()],[`Location Change Requests`,N()],[`Applications`,R()],[`Complaints`,W()],[`Government Schemes`,q()],[`Notices`,Q()],[`West Bengal Locations`,D()],[`Officers`,A()]],t=await Promise.allSettled(e.map(([,e])=>e)),n=[];t.forEach((t,r)=>{t.status===`rejected`&&(v(e[r][0],t.reason),n.push(e[r][0]))}),n.length?h(`Some sections could not load: ${n.join(`, `)}. Check Supabase permissions.`,!0):(g(),console.log(`Gram Saathi Admin Dashboard loaded.`))}catch(e){v(`Admin dashboard initialization`,e),h(e.message||`Unable to initialize the admin dashboard.`,!0)}}ie(),ae(),window.addEventListener(`pagehide`,()=>{S.subscription.unsubscribe()})})}))();