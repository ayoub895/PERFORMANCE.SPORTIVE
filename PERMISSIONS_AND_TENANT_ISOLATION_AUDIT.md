# PERMISSIONS AND TENANT ISOLATION AUDIT

**Date:** 2026-12-01  
**Roles audited:** Platform Owner, Director, Admin, Coach  
**Institutions used:** MAIN (`inst-main`), ELITE (`inst-second`)  
**Accounts used:** `ayoubmalleh772@gmail.com`, `director@demo.tn`, `manager@demo.tn` (legacy manager), `admin@demo.tn`, `coach@demo.tn`, `manager2@demo.tn`, `coach2@demo.tn`.

---

## 1. Permission source of truth

The browser and domain logic use `src/lib/permissions.js`. The same model is expressed in SQL helpers and RLS policies in the migrations. The four official roles are:

| Role | Scope | Core authority |
|---|---|---|
| `platform_owner` | Platform-wide **read** visibility | Platform institutions/users/invitations, platform audit; institutional writes only with explicit access |
| `director` | One institution | All institutional writes, years write, test cancellation, settings |
| `admin` | One institution | Institutional operations, bulk entry, users/invitations; **years read-only** |
| `coach` | One institution | Read-only institutional data + attendance, sessions, Hooper, private notebook, audit read |

Legacy `manager` normalises to `director`. Legacy `supervisor` is removed and fails closed. Pending/rejected memberships receive no permissions.

---

## 2. Role matrix and browser evidence

| Capability | Platform Owner | Director | Admin | Coach | Evidence |
|---|---|---|---|---|---|
| View dashboard | Yes (platform dashboard) | Yes | Yes | Yes | All four logged in |
| View students | Platform-wide | Own institution | Own institution | Own institution | MAIN/ELITE scoped lists |
| Create/edit student | Explicit access only | Yes | Yes | No | Coach had no add button |
| Archive student | Explicit access only | Yes | Yes | No | Director archived `TDEL` |
| Attendance write | Explicit access only | Yes | Yes | Yes | Coach role has exception; UI present |
| Sessions write | Explicit access only | Yes | Yes | Yes | Source matrix; CRUD not exercised |
| Hooper write | Explicit access only | Yes | Yes | Yes | Coach role has exception |
| Tests/results write | Explicit access only | Yes | Yes | No | Director entered four results |
| BARÈME write | Explicit access only | Yes | Yes | No | Director created/activated v3; Coach page had no save |
| Measurements write | Explicit access only | Yes | Yes | No | Director saved measurements |
| Bulk entry | No | Yes | Yes | No | Coach nav lacks Bulk |
| Years view | Yes | Yes | Yes | Yes | All roles can open |
| Years write | Explicit access only | Yes | **No** | No | Admin page had no create/archive buttons |
| Test cancellation | No | Yes | No | No | Director page had “إلغاء الاختبار”; Admin did not |
| Programs write | No (removed by 0021) | Yes | Yes | No | Source matrix |
| Reports view/export | Platform report visibility | Yes | Yes | View only | Coach report nav present; export by permission |
| Conversations | No (platform scope) | Yes | Yes | No (private notebook instead) | Coach nav showed notebook, not conversations |
| Settings | Platform owner settings | Yes | Yes | No | Coach blocked from `#/settings` |
| Audit read | Platform audit | Yes | Yes | Yes | Audit page opened |
| Invite director/admin/coach | Director/admin/coach | Admin/coach | Coach only | No | `canInviteRole` matrix |
| Enter institution | Yes (explicit) | Own | Own | Own | Owner switched MAIN/ELITE |

**Result:** the visible navigation and the action-level permission checks matched the declared matrix in all browser checks. No tested role saw an action it should not have.

---

## 3. Tenant isolation evidence

### 3.1 Institution data

| Session | Visible institution | Students | Sections | Settings |
|---|---|---|---:|---|
| Director MAIN | MAIN | 7 (S001–S006 + T999) | 2 | MAIN only |
| Admin MAIN | MAIN | 7 | 2 | MAIN only |
| Coach MAIN | MAIN | 7 | 2 | No settings |
| Director ELITE (`manager2`) | ELITE | 2 (E001–E002) | 1 (“قسم أ”) | ELITE only |
| Coach ELITE (`coach2`) | ELITE | 2 (E001–E002) | 1 | No settings, no add |
| Platform Owner | Platform | Selector / explicit entry | Both | Platform settings |

No MAIN student appeared in an ELITE list, and no ELITE student appeared in a MAIN list.

### 3.2 Conversations and messages

- MAIN Director created a conversation with `institutionId=inst-main`.
- The stored message carried `institutionId=inst-main`.
- A seeded ELITE conversation/message existed in the database but was not visible to the MAIN Director.
- The conversation screen states “محادثات داخلية بين أعضاء نفس المؤسسة فقط” and “لا يمكن الوصول إلى محادثات مؤسسة أخرى”.

### 3.3 Platform Owner visibility versus write authority

- Owner dashboard listed both institutions and all 7 users.
- “Enter institution” switched the active scope: MAIN showed MAIN students; ELITE showed ELITE students.
- Source logic (`visibleInstitutionIds`, `mutationInstitutionId`) separates platform-wide read visibility from explicit mutation access. The owner does not receive a blanket institutional write grant.
- In the local demo, entering an institution is a scope switch, not an automatic permanent membership grant.

### 3.4 Membership and invitation safety

Static and unit checks confirm:

- pending/rejected members have no permission and no institution scope;
- invitation authority never exceeds the inviter’s role;
- an institution user cannot invite into another institution;
- invitation tokens are hashed, single-use and expiring;
- the Platform Owner approves memberships; accepting an invitation does not grant access by itself.

These were **not** exercised through a live email/token flow.

---

## 4. Negative checks

| Attempt | Result |
|---|---|
| Coach opens `#/settings` | Redirected to dashboard |
| Coach opens `#/bulk` | Redirected to dashboard |
| Coach opens `#/conversations` | Redirected to dashboard |
| Coach opens `#/barme` | Page readable, no save/activation controls |
| Coach opens `#/years` | Page readable, no create/archive/cancel controls |
| Admin opens `#/years` | No year creation, no test cancellation |
| Admin edits BARÈME | Allowed by matrix (`barme.write`) |
| Director cancels tests | Action visible |
| ELITE Director sees MAIN data | No |
| MAIN Director sees ELITE data | No |
| Platform Owner sees both institutions | Yes (read) |

---

## 5. Residual permission risks

1. **Runtime RLS not executed.** The browser used local demo mode. SQL policy text, grants and helper functions were statically checked but not run against PostgREST/JWT.
2. **Invitation lifecycle not exercised.** Invite → email → accept → pending → approve/reject was not run end-to-end.
3. **Owner explicit-access semantics.** The SQL and client both separate platform read visibility from institutional mutation; this should be re-proven with a real owner account and two test institutions.
4. **Service-role isolation.** Static checks confirm the service role remains server-only; runtime Edge Function secrets were not inspected or deployed.
5. **Direct API bypass.** A malicious client could call PostgREST directly; only live RLS testing can prove that the database, not the UI, is the final authority.

---

## 6. Verdict

**PASS for tested client-side role separation and demo tenant isolation.** No cross-institution leak was observed. **Not certified for production** until the RLS/RPC/invitation checks are executed against a real Supabase test project.


## Independent repair addendum — 2026-12-01

The original audit matrix records the earlier Coach restriction and is superseded for the communication feature. Coaches now retain `notebook.write` and additionally receive `conversations.write` through frontend permission configuration and additive migration `20261201120000_0031_enable_coach_conversations.sql`. The navigation shows Conversations to active institutional users with that permission. Cross-institution creation remains forbidden in domain tests, and SQL tenant checks remain participant- and institution-scoped. No live RLS test has yet been performed.
