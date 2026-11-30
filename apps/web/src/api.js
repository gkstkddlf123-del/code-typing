// 서버 주소는 여기서만 정한다. 코드 안에 주소를 직접 쓰지 않는다.
//   내 컴퓨터: .env.development 의 VITE_API_URL (http://localhost:3000)
//   Vercel:    Vercel 환경변수 VITE_API_URL (https://○○.onrender.com) → 넣은 뒤 다시 배포해야 반영된다
// VITE_로 시작하는 값은 빌드할 때 코드에 박혀 브라우저에 공개된다. 비밀값을 두지 않는다.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

// 서버에 GET 요청을 보내고 { ok, status, body, ms } 를 돌려준다 (상태 줄용)
export async function getJson(path, { signal } = {}) {
  const t0 = performance.now()
  const res = await fetch(API_URL + path, { signal })
  const body = await res.json().catch(() => null)
  return { ok: res.ok, status: res.status, body, ms: Math.round(performance.now() - t0) }
}

const CLIENT_KEY = 'code-typing.client-id'
let memoryClientId = null

// 브라우저별 익명 ID. 로그인이 아니라 "내 기록" 구분용이다.
export function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_KEY)
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(CLIENT_KEY, id) }
    return id
  } catch {
    memoryClientId ||= crypto.randomUUID()
    return memoryClientId
  }
}

// API 요청. 실패하면 화면에 보여 줄 문장을 담은 Error를 던진다.
// withId=false: 공개 API — 맞춤 헤더를 붙이지 않아야 브라우저 사전 요청(preflight) 없이 보낸다.
export async function api(path, { method = 'GET', body, withId = true } = {}) {
  if (!API_URL) throw Error('서버 주소가 없습니다. VITE_API_URL을 설정하고 다시 배포하세요')
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(withId ? { 'X-Client-Id': getClientId() } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(90000),
    })
  } catch (e) {
    throw Error(e.name === 'TimeoutError' ? '서버 응답이 90초 동안 없어요' : '서버에 연결하지 못했어요')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw Object.assign(Error(data?.error || `응답 오류 ${res.status}`), { status: res.status })
  return data
}
